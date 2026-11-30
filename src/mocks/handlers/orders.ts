import { HttpResponse, http } from "msw";
import { WAREHOUSES } from "@/shared/constants/commerce";
import { recordWorkspaceEvent } from "../audit";
import { currentUser } from "../auth";
import type { MockOrder, MockOrderStatus } from "../data/orders";
import { db } from "../db";
import { paginate } from "../paginate";
import { fail, ok } from "../respond";

const STATUSES: MockOrderStatus[] = ["pending", "paid", "shipped", "cancelled"];

const ADDRESSES = [
  {
    line1: "412 Meadow Lane",
    city: "Oakland",
    state: "CA",
    postalCode: "94607",
    country: "United States",
  },
  {
    line1: "890 Larry Ave",
    city: "San Francisco",
    state: "CA",
    postalCode: "94107",
    country: "United States",
  },
  {
    line1: "215 Washburn Blvd",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
  },
  {
    line1: "74 Pine Street",
    city: "Seattle",
    state: "WA",
    postalCode: "98101",
    country: "United States",
  },
];

const unauthorized = () => fail(401, "UNAUTHORIZED", "Sign in to continue.");
const notFound = () => fail(404, "NOT_FOUND", "Order not found.");

function withDetails(order: MockOrder, includeItems = false) {
  const customer = db.customers.find((c) => c.id === order.customerId);
  const { customerId, ...rest } = order;
  const seed = Number.parseInt(order.number.replace(/\D/g, ""), 10) || 1001;

  const base = {
    ...rest,
    customer: customer
      ? {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          company: customer.company,
        }
      : { id: customerId, name: "Deleted customer", email: "", company: "" },
  };

  if (!includeItems) return base;

  const primaryProduct = db.products[seed % db.products.length];
  const secondaryProduct = db.products[(seed + 2) % db.products.length];
  const itemOnePrice = primaryProduct?.priceCents ?? 7949;
  const itemTwoPrice = secondaryProduct?.priceCents ?? 3999;
  const items = [
    {
      sku: primaryProduct?.sku ?? "BW-101",
      name: primaryProduct?.name ?? "ASOS Ridley High Waist",
      quantity: 1,
      unitPriceCents: itemOnePrice,
      lineTotalCents: itemOnePrice,
    },
    ...(seed % 2 === 0
      ? [
          {
            sku: secondaryProduct?.sku ?? "BW-103",
            name: secondaryProduct?.name ?? "Half Sleeve Shirt",
            quantity: 1,
            unitPriceCents: itemTwoPrice,
            lineTotalCents: itemTwoPrice,
          },
        ]
      : []),
  ];
  const subtotalCents = items.reduce(
    (sum, item) => sum + item.lineTotalCents,
    0,
  );
  const shippingCents = subtotalCents > 250_000 ? 0 : 9_900;
  const taxCents = Math.round(subtotalCents * 0.12);
  const computedTotal = subtotalCents + shippingCents + taxCents;

  return {
    ...base,
    total: computedTotal,
    subtotalCents,
    shippingCents,
    taxCents,
    items,
    shippingAddress: ADDRESSES[seed % ADDRESSES.length],
    fulfillment: {
      warehouse: WAREHOUSES[seed % WAREHOUSES.length],
      carrier: seed % 2 === 0 ? "UPS Ground" : "FedEx 2Day",
      trackingNumber: `1Z999AA10${String(seed).padStart(7, "0")}`,
    },
  };
}

export function orderHandlers(baseUrl: string) {
  return [
    http.get(`${baseUrl}/orders`, ({ request }) => {
      if (!currentUser(request)) return unauthorized();
      const params = new URL(request.url).searchParams;
      const search = params.get("search")?.trim().toLowerCase();
      const status = params.get("status");

      const enriched = db.orders.map((order) => withDetails(order, false));
      const matches = enriched.filter(
        (order) =>
          (!search ||
            [order.number, order.customer.name, order.customer.email].some(
              (v) => v.toLowerCase().includes(search),
            )) &&
          (!status || order.status === status),
      );
      const { items, meta } = paginate(matches, params);
      return ok(items, { meta });
    }),

    http.post(`${baseUrl}/orders`, async ({ request }) => {
      const actor = currentUser(request);
      if (!actor) return unauthorized();
      const body = (await request.json()) as {
        customerId?: string;
        total?: number;
        status?: MockOrderStatus;
      };
      const customer = db.customers.find((c) => c.id === body.customerId);
      if (!customer) {
        return fail(422, "VALIDATION_FAILED", "Select a valid customer.", [
          { field: "customerId", message: "Select a valid customer." },
        ]);
      }
      if (typeof body.total !== "number" || body.total <= 0) {
        return fail(422, "VALIDATION_FAILED", "Total must be positive.", [
          { field: "total", message: "Enter a valid order total." },
        ]);
      }
      const nextNum = 1001 + db.orders.length;
      const order: MockOrder = {
        id: `ord_${crypto.randomUUID().slice(0, 8)}`,
        number: `#${nextNum}`,
        customerId: customer.id,
        status:
          body.status && STATUSES.includes(body.status)
            ? body.status
            : "pending",
        total: Math.round(body.total),
        createdAt: new Date().toISOString(),
      };
      db.orders.unshift(order);
      recordWorkspaceEvent({
        actor: actor.name,
        action: "Created order",
        resource: `${order.number} (${customer.name})`,
        href: `/orders/${order.id}`,
        activityKind: "create",
        notificationKind: "order",
      });
      return ok(withDetails(order, true), { status: 201 });
    }),

    http.get(`${baseUrl}/orders/:id`, ({ request, params }) => {
      if (!currentUser(request)) return unauthorized();
      const order = db.orders.find((o) => o.id === params.id);
      return order ? ok(withDetails(order, true)) : notFound();
    }),

    http.patch(`${baseUrl}/orders/:id`, async ({ request, params }) => {
      const actor = currentUser(request);
      if (!actor) return unauthorized();
      const order = db.orders.find((o) => o.id === params.id);
      if (!order) return notFound();
      const { status } = (await request.json()) as { status?: MockOrderStatus };
      if (!status || !STATUSES.includes(status)) {
        return fail(422, "VALIDATION_FAILED", "Choose a valid status.", [
          { field: "status", message: "Choose a valid status." },
        ]);
      }
      order.status = status;
      recordWorkspaceEvent({
        actor: actor.name,
        action: `Updated order status to ${status}`,
        resource: order.number,
        href: `/orders/${order.id}`,
        activityKind: "update",
        notificationKind: "order",
      });
      return ok(withDetails(order, true));
    }),

    http.delete(`${baseUrl}/orders/:id`, ({ request, params }) => {
      const actor = currentUser(request);
      if (!actor) return unauthorized();
      const index = db.orders.findIndex((o) => o.id === params.id);
      if (index === -1) return notFound();
      const [removed] = db.orders.splice(index, 1);
      recordWorkspaceEvent({
        actor: actor.name,
        action: "Deleted order",
        resource: removed.number,
        href: "/orders",
        activityKind: "delete",
        notificationKind: "order",
        severity: "warning",
      });
      return new HttpResponse(null, { status: 204 });
    }),

    http.get(`${baseUrl}/orders/:id/payments`, ({ request, params }) => {
      if (!currentUser(request)) return unauthorized();
      const order = db.orders.find((o) => o.id === params.id);
      if (!order) return notFound();
      const detailed = withDetails(order, true);
      const records = db.payments
        .filter((p) => p.orderId === params.id)
        .map((p) => ({ ...p, amount: detailed.total }));
      return ok(records);
    }),
  ];
}
