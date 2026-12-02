import { HttpResponse, http } from "msw";
import { DEFAULT_WAREHOUSE } from "@/shared/constants/commerce";
import { recordWorkspaceEvent } from "../audit";
import { requireRole } from "../auth";
import type {
  MockCampaign,
  MockDiscount,
  MockInvoice,
  MockPayout,
  MockPurchaseOrder,
  MockSupplier,
  MockTeamMember,
  MockWarehouseStock,
} from "../data/erp";
import { db } from "../db";
import { paginate } from "../paginate";
import { fail, ok } from "../respond";
import {
  deriveWarehouseStatus,
  receivePurchaseOrderStock,
  syncOrderFromInvoice,
  syncProductFromStock,
} from "./erpEffects";

const notFound = (message: string) => fail(404, "NOT_FOUND", message);

function filterBySearch<T>(
  rows: T[],
  params: URLSearchParams,
  pickFields: (row: T) => string[],
  statusField?: (row: T) => string,
) {
  const search = params.get("search")?.trim().toLowerCase();
  const status = params.get("status");
  return rows.filter(
    (row) =>
      (!search ||
        pickFields(row).some((value) =>
          value.toLowerCase().includes(search),
        )) &&
      (!status || status === "all" || statusField?.(row) === status),
  );
}

export function erpHandlers(baseUrl: string) {
  return [
    http.get(`${baseUrl}/inventory/stock`, ({ request }) => {
      const auth = requireRole(request, ["admin", "catalog_manager"]);
      if (auth.error) return auth.error;
      const params = new URL(request.url).searchParams;
      const matches = filterBySearch(
        db.warehouseStock,
        params,
        (row) => [row.sku, row.productName, row.warehouse],
        (row) => row.status,
      );
      const { items, meta } = paginate(matches, params);
      return ok(items, { meta });
    }),

    http.post(`${baseUrl}/inventory/stock`, async ({ request }) => {
      const auth = requireRole(request, ["admin", "catalog_manager"]);
      if (auth.error) return auth.error;
      const body = (await request.json()) as Partial<MockWarehouseStock>;
      if (!body.sku?.trim() || !body.productName?.trim()) {
        return fail(
          422,
          "VALIDATION_FAILED",
          "SKU and product name are required.",
        );
      }
      const onHand = Math.max(0, body.onHand ?? 0);
      const reorderPoint = Math.max(1, body.reorderPoint ?? 10);
      const item: MockWarehouseStock = {
        id: `stk_${crypto.randomUUID().slice(0, 8)}`,
        sku: body.sku.trim().toUpperCase(),
        productName: body.productName.trim(),
        warehouse:
          (body.warehouse as MockWarehouseStock["warehouse"]) ||
          DEFAULT_WAREHOUSE,
        onHand,
        reserved: Math.max(0, body.reserved ?? 0),
        reorderPoint,
        status: deriveWarehouseStatus(onHand, reorderPoint),
        updatedAt: new Date().toISOString(),
      };
      db.warehouseStock.unshift(item);
      syncProductFromStock(item);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Added warehouse stock SKU",
        resource: `${item.sku} (${item.warehouse})`,
        href: "/inventory",
        activityKind: "create",
        notificationKind: "stock",
      });
      return ok(item, { status: 201 });
    }),

    http.post(
      `${baseUrl}/inventory/stock/:id/restock`,
      ({ request, params }) => {
        const auth = requireRole(request, ["admin", "catalog_manager"]);
        if (auth.error) return auth.error;
        const stock = db.warehouseStock.find((row) => row.id === params.id);
        if (!stock) return notFound("Stock item not found.");
        stock.onHand += 25;
        stock.status = deriveWarehouseStatus(stock.onHand, stock.reorderPoint);
        stock.updatedAt = new Date().toISOString();
        syncProductFromStock(stock);
        recordWorkspaceEvent({
          actor: auth.user.name,
          action: "Restocked +25 units",
          resource: stock.sku,
          href: "/inventory",
          activityKind: "update",
          notificationKind: "stock",
        });
        return ok(stock);
      },
    ),

    http.patch(
      `${baseUrl}/inventory/stock/:id`,
      async ({ request, params }) => {
        const auth = requireRole(request, ["admin", "catalog_manager"]);
        if (auth.error) return auth.error;
        const stock = db.warehouseStock.find((row) => row.id === params.id);
        if (!stock) return notFound("Stock item not found.");
        const body = (await request.json()) as Partial<
          Pick<
            MockWarehouseStock,
            "onHand" | "reserved" | "reorderPoint" | "warehouse"
          >
        >;
        if (typeof body.onHand === "number")
          stock.onHand = Math.max(0, body.onHand);
        if (typeof body.reserved === "number") {
          stock.reserved = Math.max(0, body.reserved);
        }
        if (typeof body.reorderPoint === "number") {
          stock.reorderPoint = Math.max(1, body.reorderPoint);
        }
        if (body.warehouse) stock.warehouse = body.warehouse;
        stock.status = deriveWarehouseStatus(stock.onHand, stock.reorderPoint);
        stock.updatedAt = new Date().toISOString();
        syncProductFromStock(stock);
        recordWorkspaceEvent({
          actor: auth.user.name,
          action: "Adjusted warehouse stock",
          resource: `${stock.sku} (${stock.onHand} units)`,
          href: "/inventory",
          activityKind: "update",
          notificationKind: "stock",
        });
        return ok(stock);
      },
    ),

    http.delete(`${baseUrl}/inventory/stock/:id`, ({ request, params }) => {
      const auth = requireRole(request, ["admin", "catalog_manager"]);
      if (auth.error) return auth.error;
      const index = db.warehouseStock.findIndex((row) => row.id === params.id);
      if (index === -1) return notFound("Stock item not found.");
      const [removed] = db.warehouseStock.splice(index, 1);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Removed warehouse SKU",
        resource: removed.sku,
        href: "/inventory",
        activityKind: "delete",
        notificationKind: "stock",
        severity: "warning",
      });
      return new HttpResponse(null, { status: 204 });
    }),

    http.get(`${baseUrl}/inventory/purchase-orders`, ({ request }) => {
      const auth = requireRole(request, ["admin", "catalog_manager"]);
      if (auth.error) return auth.error;
      const params = new URL(request.url).searchParams;
      const matches = filterBySearch(
        db.purchaseOrders,
        params,
        (row) => [row.poNumber, row.supplierName, row.warehouse, row.sku ?? ""],
        (row) => row.status,
      );
      const { items, meta } = paginate(matches, params);
      return ok(items, { meta });
    }),

    http.post(`${baseUrl}/inventory/purchase-orders`, async ({ request }) => {
      const auth = requireRole(request, ["admin", "catalog_manager"]);
      if (auth.error) return auth.error;
      const body = (await request.json()) as Partial<MockPurchaseOrder>;
      if (!body.supplierName?.trim()) {
        return fail(422, "VALIDATION_FAILED", "Supplier is required.");
      }
      const po: MockPurchaseOrder = {
        id: `po_${crypto.randomUUID().slice(0, 8)}`,
        poNumber: `#PO-${4082 + db.purchaseOrders.length}`,
        supplierName: body.supplierName.trim(),
        warehouse: body.warehouse?.trim() || DEFAULT_WAREHOUSE,
        sku: body.sku?.trim().toUpperCase() || undefined,
        itemsCount: body.itemsCount ?? 50,
        totalCents: body.totalCents ?? 125_000,
        expectedDate:
          body.expectedDate ||
          new Date(Date.now() + 7 * 86400_000).toISOString(),
        status: body.status ?? "in_transit",
      };
      db.purchaseOrders.unshift(po);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Created purchase order",
        resource: po.poNumber,
        href: "/inventory/purchase-orders",
        activityKind: "create",
        notificationKind: "stock",
      });
      return ok(po, { status: 201 });
    }),

    http.patch(
      `${baseUrl}/inventory/purchase-orders/:id`,
      async ({ request, params }) => {
        const auth = requireRole(request, ["admin", "catalog_manager"]);
        if (auth.error) return auth.error;
        const po = db.purchaseOrders.find((row) => row.id === params.id);
        if (!po) return notFound("Purchase order not found.");
        const previousStatus = po.status;
        const body = (await request.json()) as Partial<MockPurchaseOrder>;
        Object.assign(po, body);
        if (previousStatus !== "received" && po.status === "received") {
          receivePurchaseOrderStock(po);
        }
        recordWorkspaceEvent({
          actor: auth.user.name,
          action: `Updated PO status (${po.status})`,
          resource: po.poNumber,
          href: "/inventory/purchase-orders",
          activityKind: "update",
          notificationKind: "stock",
        });
        return ok(po);
      },
    ),

    http.delete(
      `${baseUrl}/inventory/purchase-orders/:id`,
      ({ request, params }) => {
        const auth = requireRole(request, ["admin", "catalog_manager"]);
        if (auth.error) return auth.error;
        const index = db.purchaseOrders.findIndex(
          (row) => row.id === params.id,
        );
        if (index === -1) return notFound("Purchase order not found.");
        const [removed] = db.purchaseOrders.splice(index, 1);
        recordWorkspaceEvent({
          actor: auth.user.name,
          action: "Deleted purchase order",
          resource: removed.poNumber,
          href: "/inventory/purchase-orders",
          activityKind: "delete",
          severity: "warning",
        });
        return new HttpResponse(null, { status: 204 });
      },
    ),

    http.get(`${baseUrl}/inventory/suppliers`, ({ request }) => {
      const auth = requireRole(request, ["admin", "catalog_manager"]);
      if (auth.error) return auth.error;
      const params = new URL(request.url).searchParams;
      const matches = filterBySearch(
        db.suppliers,
        params,
        (row) => [row.code, row.name, row.region, row.contactEmail],
        (row) => row.status,
      );
      const { items, meta } = paginate(matches, params);
      return ok(items, { meta });
    }),

    http.post(`${baseUrl}/inventory/suppliers`, async ({ request }) => {
      const auth = requireRole(request, ["admin", "catalog_manager"]);
      if (auth.error) return auth.error;
      const body = (await request.json()) as Partial<MockSupplier>;
      if (!body.name?.trim() || !body.contactEmail?.trim()) {
        return fail(422, "VALIDATION_FAILED", "Name and email are required.");
      }
      const supplier: MockSupplier = {
        id: `sup_${crypto.randomUUID().slice(0, 8)}`,
        code:
          body.code?.trim().toUpperCase() || `SUP-${225 + db.suppliers.length}`,
        name: body.name.trim(),
        contactEmail: body.contactEmail.trim().toLowerCase(),
        region: body.region?.trim() || "India",
        leadTimeDays: body.leadTimeDays ?? 10,
        activeSkus: body.activeSkus ?? 5,
        status: body.status ?? "active",
      };
      db.suppliers.unshift(supplier);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Added supplier",
        resource: supplier.name,
        href: "/inventory/suppliers",
        activityKind: "create",
      });
      return ok(supplier, { status: 201 });
    }),

    http.patch(
      `${baseUrl}/inventory/suppliers/:id`,
      async ({ request, params }) => {
        const auth = requireRole(request, ["admin", "catalog_manager"]);
        if (auth.error) return auth.error;
        const supplier = db.suppliers.find((row) => row.id === params.id);
        if (!supplier) return notFound("Supplier not found.");
        const body = (await request.json()) as Partial<MockSupplier>;
        Object.assign(supplier, {
          ...body,
          ...(body.name && { name: body.name.trim() }),
          ...(body.contactEmail && {
            contactEmail: body.contactEmail.trim().toLowerCase(),
          }),
          ...(body.region && { region: body.region.trim() }),
        });
        recordWorkspaceEvent({
          actor: auth.user.name,
          action: "Updated supplier",
          resource: supplier.name,
          href: "/inventory/suppliers",
          activityKind: "update",
        });
        return ok(supplier);
      },
    ),

    http.delete(`${baseUrl}/inventory/suppliers/:id`, ({ request, params }) => {
      const auth = requireRole(request, ["admin", "catalog_manager"]);
      if (auth.error) return auth.error;
      const index = db.suppliers.findIndex((row) => row.id === params.id);
      if (index === -1) return notFound("Supplier not found.");
      const [removed] = db.suppliers.splice(index, 1);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Removed supplier",
        resource: removed.name,
        href: "/inventory/suppliers",
        activityKind: "delete",
        severity: "warning",
      });
      return new HttpResponse(null, { status: 204 });
    }),

    http.get(`${baseUrl}/finance/invoices`, ({ request }) => {
      const auth = requireRole(request, ["admin", "finance_analyst"]);
      if (auth.error) return auth.error;
      const params = new URL(request.url).searchParams;
      const matches = filterBySearch(
        db.invoices,
        params,
        (row) => [row.invoiceNumber, row.customerName, row.orderNumber],
        (row) => row.status,
      );
      const { items, meta } = paginate(matches, params);
      return ok(items, { meta });
    }),

    http.post(`${baseUrl}/finance/invoices`, async ({ request }) => {
      const auth = requireRole(request, ["admin", "finance_analyst"]);
      if (auth.error) return auth.error;
      const body = (await request.json()) as Partial<MockInvoice>;
      if (!body.customerName?.trim()) {
        return fail(422, "VALIDATION_FAILED", "Customer name is required.");
      }
      const invoice: MockInvoice = {
        id: `inv_${crypto.randomUUID().slice(0, 8)}`,
        invoiceNumber: `INV-${9042 + db.invoices.length}`,
        customerName: body.customerName.trim(),
        orderNumber: body.orderNumber?.trim() || "#1001",
        issuedAt: new Date().toISOString(),
        dueDate:
          body.dueDate || new Date(Date.now() + 14 * 86400_000).toISOString(),
        amountCents: body.amountCents ?? 250_000,
        status: body.status ?? "pending",
      };
      db.invoices.unshift(invoice);
      syncOrderFromInvoice(invoice);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Issued invoice",
        resource: invoice.invoiceNumber,
        href: "/finance",
        activityKind: "create",
      });
      return ok(invoice, { status: 201 });
    }),

    http.patch(
      `${baseUrl}/finance/invoices/:id`,
      async ({ request, params }) => {
        const auth = requireRole(request, ["admin", "finance_analyst"]);
        if (auth.error) return auth.error;
        const invoice = db.invoices.find((row) => row.id === params.id);
        if (!invoice) return notFound("Invoice not found.");
        const body = (await request.json()) as Partial<MockInvoice>;
        Object.assign(invoice, body);
        syncOrderFromInvoice(invoice);
        recordWorkspaceEvent({
          actor: auth.user.name,
          action: `Marked invoice ${invoice.status}`,
          resource: invoice.invoiceNumber,
          href: "/finance",
          activityKind: "update",
        });
        return ok(invoice);
      },
    ),

    http.delete(`${baseUrl}/finance/invoices/:id`, ({ request, params }) => {
      const auth = requireRole(request, ["admin", "finance_analyst"]);
      if (auth.error) return auth.error;
      const index = db.invoices.findIndex((row) => row.id === params.id);
      if (index === -1) return notFound("Invoice not found.");
      const [removed] = db.invoices.splice(index, 1);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Voided invoice",
        resource: removed.invoiceNumber,
        href: "/finance",
        activityKind: "delete",
        severity: "warning",
      });
      return new HttpResponse(null, { status: 204 });
    }),

    http.get(`${baseUrl}/finance/payouts`, ({ request }) => {
      const auth = requireRole(request, ["admin", "finance_analyst"]);
      if (auth.error) return auth.error;
      const params = new URL(request.url).searchParams;
      const matches = filterBySearch(
        db.payouts,
        params,
        (row) => [row.batchNumber, row.channel, row.destination],
        (row) => row.status,
      );
      const { items, meta } = paginate(matches, params);
      return ok(items, { meta });
    }),

    http.post(`${baseUrl}/finance/payouts`, async ({ request }) => {
      const auth = requireRole(request, ["admin", "finance_analyst"]);
      if (auth.error) return auth.error;
      const body = (await request.json()) as Partial<MockPayout>;
      const grossCents = Math.max(10_000, body.grossCents ?? 2_500_000);
      const feesCents = Math.round(grossCents * 0.015);
      const payout: MockPayout = {
        id: `payb_${crypto.randomUUID().slice(0, 8)}`,
        batchNumber: `STL-2026-${119 + db.payouts.length}`,
        channel: body.channel ?? "Razorpay",
        destination: body.destination?.trim() || "HDFC Corporate ••4821",
        grossCents,
        feesCents,
        netCents: grossCents - feesCents,
        settledAt: new Date(Date.now() + 2 * 86400_000).toISOString(),
        status: "processing",
      };
      db.payouts.unshift(payout);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Initiated settlement payout",
        resource: payout.batchNumber,
        href: "/finance/payouts",
        activityKind: "create",
      });
      return ok(payout, { status: 201 });
    }),

    http.patch(
      `${baseUrl}/finance/payouts/:id`,
      async ({ request, params }) => {
        const auth = requireRole(request, ["admin", "finance_analyst"]);
        if (auth.error) return auth.error;
        const payout = db.payouts.find((row) => row.id === params.id);
        if (!payout) return notFound("Payout not found.");
        const body = (await request.json()) as Partial<MockPayout>;
        Object.assign(payout, body);
        recordWorkspaceEvent({
          actor: auth.user.name,
          action: `Updated payout to ${payout.status}`,
          resource: payout.batchNumber,
          href: "/finance/payouts",
          activityKind: "update",
        });
        return ok(payout);
      },
    ),

    http.get(`${baseUrl}/growth/campaigns`, ({ request }) => {
      const auth = requireRole(request, ["admin"]);
      if (auth.error) return auth.error;
      const params = new URL(request.url).searchParams;
      const matches = filterBySearch(
        db.campaigns,
        params,
        (row) => [row.name, row.channel],
        (row) => row.status,
      );
      const { items, meta } = paginate(matches, params);
      return ok(items, { meta });
    }),

    http.post(`${baseUrl}/growth/campaigns`, async ({ request }) => {
      const auth = requireRole(request, ["admin"]);
      if (auth.error) return auth.error;
      const body = (await request.json()) as Partial<MockCampaign>;
      if (!body.name?.trim()) {
        return fail(422, "VALIDATION_FAILED", "Campaign name is required.");
      }
      const campaign: MockCampaign = {
        id: `cmp_${crypto.randomUUID().slice(0, 8)}`,
        name: body.name.trim(),
        channel: body.channel ?? "Meta Ads",
        spendCents: body.spendCents ?? 1_500_000,
        revenueCents: body.revenueCents ?? 0,
        conversions: body.conversions ?? 0,
        status: body.status ?? "active",
      };
      db.campaigns.unshift(campaign);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Launched campaign",
        resource: campaign.name,
        href: "/campaigns",
        activityKind: "create",
      });
      return ok(campaign, { status: 201 });
    }),

    http.patch(
      `${baseUrl}/growth/campaigns/:id`,
      async ({ request, params }) => {
        const auth = requireRole(request, ["admin"]);
        if (auth.error) return auth.error;
        const campaign = db.campaigns.find((row) => row.id === params.id);
        if (!campaign) return notFound("Campaign not found.");
        const body = (await request.json()) as Partial<MockCampaign>;
        Object.assign(campaign, body);
        recordWorkspaceEvent({
          actor: auth.user.name,
          action: `Updated campaign (${campaign.status})`,
          resource: campaign.name,
          href: "/campaigns",
          activityKind: "update",
        });
        return ok(campaign);
      },
    ),

    http.delete(`${baseUrl}/growth/campaigns/:id`, ({ request, params }) => {
      const auth = requireRole(request, ["admin"]);
      if (auth.error) return auth.error;
      const index = db.campaigns.findIndex((row) => row.id === params.id);
      if (index === -1) return notFound("Campaign not found.");
      const [removed] = db.campaigns.splice(index, 1);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Deleted campaign",
        resource: removed.name,
        href: "/campaigns",
        activityKind: "delete",
        severity: "warning",
      });
      return new HttpResponse(null, { status: 204 });
    }),

    http.get(`${baseUrl}/growth/discounts`, ({ request }) => {
      const auth = requireRole(request, ["admin"]);
      if (auth.error) return auth.error;
      const params = new URL(request.url).searchParams;
      const matches = filterBySearch(
        db.discounts,
        params,
        (row) => [row.code, row.description],
        (row) => row.status,
      );
      const { items, meta } = paginate(matches, params);
      return ok(items, { meta });
    }),

    http.post(`${baseUrl}/growth/discounts`, async ({ request }) => {
      const auth = requireRole(request, ["admin"]);
      if (auth.error) return auth.error;
      const body = (await request.json()) as Partial<MockDiscount>;
      if (!body.code?.trim()) {
        return fail(422, "VALIDATION_FAILED", "Coupon code is required.");
      }
      const discount: MockDiscount = {
        id: `dsc_${crypto.randomUUID().slice(0, 8)}`,
        code: body.code.trim().toUpperCase(),
        description: body.description?.trim() || "Storewide promotion",
        discountLabel: body.discountLabel?.trim() || "15% OFF",
        usedCount: 0,
        usageLimit: body.usageLimit ?? 250,
        expiresAt:
          body.expiresAt || new Date(Date.now() + 30 * 86400_000).toISOString(),
        status: "active",
      };
      db.discounts.unshift(discount);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Created coupon",
        resource: discount.code,
        href: "/discounts",
        activityKind: "create",
      });
      return ok(discount, { status: 201 });
    }),

    http.patch(
      `${baseUrl}/growth/discounts/:id`,
      async ({ request, params }) => {
        const auth = requireRole(request, ["admin"]);
        if (auth.error) return auth.error;
        const discount = db.discounts.find((row) => row.id === params.id);
        if (!discount) return notFound("Discount not found.");
        const body = (await request.json()) as Partial<MockDiscount>;
        Object.assign(discount, {
          ...body,
          ...(body.code && { code: body.code.trim().toUpperCase() }),
        });
        recordWorkspaceEvent({
          actor: auth.user.name,
          action: "Updated coupon",
          resource: discount.code,
          href: "/discounts",
          activityKind: "update",
        });
        return ok(discount);
      },
    ),

    http.patch(
      `${baseUrl}/growth/discounts/:id/toggle`,
      ({ request, params }) => {
        const auth = requireRole(request, ["admin"]);
        if (auth.error) return auth.error;
        const discount = db.discounts.find((row) => row.id === params.id);
        if (!discount) return notFound("Discount not found.");
        discount.status = discount.status === "active" ? "expired" : "active";
        recordWorkspaceEvent({
          actor: auth.user.name,
          action: `${discount.status === "active" ? "Enabled" : "Disabled"} coupon`,
          resource: discount.code,
          href: "/discounts",
          activityKind: "update",
        });
        return ok(discount);
      },
    ),

    http.delete(`${baseUrl}/growth/discounts/:id`, ({ request, params }) => {
      const auth = requireRole(request, ["admin"]);
      if (auth.error) return auth.error;
      const index = db.discounts.findIndex((row) => row.id === params.id);
      if (index === -1) return notFound("Discount not found.");
      const [removed] = db.discounts.splice(index, 1);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Deleted coupon",
        resource: removed.code,
        href: "/discounts",
        activityKind: "delete",
        severity: "warning",
      });
      return new HttpResponse(null, { status: 204 });
    }),

    http.get(`${baseUrl}/governance/team`, ({ request }) => {
      const auth = requireRole(request, ["admin"]);
      if (auth.error) return auth.error;
      const params = new URL(request.url).searchParams;
      const matches = filterBySearch(
        db.teamMembers,
        params,
        (row) => [row.name, row.email, row.role, row.department],
        (row) => row.status,
      );
      const { items, meta } = paginate(matches, params);
      return ok(items, { meta });
    }),

    http.post(`${baseUrl}/governance/team`, async ({ request }) => {
      const auth = requireRole(request, ["admin"]);
      if (auth.error) return auth.error;
      const body = (await request.json()) as Partial<MockTeamMember>;
      if (!body.name?.trim() || !body.email?.trim()) {
        return fail(422, "VALIDATION_FAILED", "Name and email are required.");
      }
      const member: MockTeamMember = {
        id: `tm_${crypto.randomUUID().slice(0, 8)}`,
        name: body.name.trim(),
        email: body.email.trim().toLowerCase(),
        role: body.role ?? "Catalog Manager",
        department: body.department?.trim() || "Operations",
        lastActive: "Pending invite",
        status: "invited",
      };
      db.teamMembers.unshift(member);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Invited team member",
        resource: `${member.name} (${member.role})`,
        href: "/team",
        activityKind: "create",
        notificationKind: "user",
      });
      return ok(member, { status: 201 });
    }),

    http.patch(
      `${baseUrl}/governance/team/:id`,
      async ({ request, params }) => {
        const auth = requireRole(request, ["admin"]);
        if (auth.error) return auth.error;
        const member = db.teamMembers.find((row) => row.id === params.id);
        if (!member) return notFound("Member not found.");
        const body = (await request.json()) as Partial<MockTeamMember>;
        Object.assign(member, body);
        if (body.status === "active") {
          member.lastActive = "Just now";
        }
        recordWorkspaceEvent({
          actor: auth.user.name,
          action:
            body.status === "active"
              ? "Activated team member"
              : `Updated role to ${member.role}`,
          resource: member.name,
          href: "/team",
          activityKind: "update",
          notificationKind: "user",
        });
        return ok(member);
      },
    ),

    http.delete(`${baseUrl}/governance/team/:id`, ({ request, params }) => {
      const auth = requireRole(request, ["admin"]);
      if (auth.error) return auth.error;
      const index = db.teamMembers.findIndex((row) => row.id === params.id);
      if (index === -1) return notFound("Member not found.");
      const [removed] = db.teamMembers.splice(index, 1);
      recordWorkspaceEvent({
        actor: auth.user.name,
        action: "Removed team member",
        resource: removed.name,
        href: "/team",
        activityKind: "delete",
        notificationKind: "user",
        severity: "warning",
      });
      return new HttpResponse(null, { status: 204 });
    }),

    http.get(`${baseUrl}/governance/audit-log`, ({ request }) => {
      const auth = requireRole(request, ["admin", "finance_analyst"]);
      if (auth.error) return auth.error;
      const params = new URL(request.url).searchParams;
      const matches = filterBySearch(
        db.auditLogs,
        params,
        (row) => [row.actor, row.action, row.resource, row.ipAddress],
        (row) => row.severity,
      );
      const { items, meta } = paginate(matches, params);
      return ok(items, { meta });
    }),
  ];
}
