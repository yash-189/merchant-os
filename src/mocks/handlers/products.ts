import { HttpResponse, http } from "msw";
import { DEFAULT_WAREHOUSE } from "@/shared/constants/commerce";
import { recordWorkspaceEvent } from "../audit";
import { currentUser } from "../auth";
import type { MockProduct, MockProductStatus } from "../data/products";
import { db } from "../db";
import { paginate } from "../paginate";
import { fail, ok } from "../respond";

type ProductInput = Partial<
  Omit<MockProduct, "id" | "soldQuantity" | "status" | "createdAt">
>;

const unauthorized = () => fail(401, "UNAUTHORIZED", "Sign in to continue.");
const notFound = () => fail(404, "NOT_FOUND", "Product not found.");

function deriveStatus(stock: number, reorderPoint = 10): MockProductStatus {
  if (stock <= 0) return "out_of_stock";
  if (stock <= reorderPoint) return "low_stock";
  return "active";
}

function validate(input: ProductInput) {
  const errors: { field: string; message: string }[] = [];
  if (!input.name?.trim()) {
    errors.push({ field: "name", message: "Product name is required." });
  }
  if (!input.sku?.trim()) {
    errors.push({ field: "sku", message: "SKU is required." });
  }
  if (typeof input.priceCents !== "number" || input.priceCents <= 0) {
    errors.push({ field: "priceCents", message: "Price must be positive." });
  }
  if (typeof input.stock !== "number" || input.stock < 0) {
    errors.push({ field: "stock", message: "Stock cannot be negative." });
  }
  return errors;
}

function deriveWarehouseStatus(stock: number, reorderPoint: number) {
  if (stock <= 0) return "out_of_stock" as const;
  if (stock <= reorderPoint) return "low_stock" as const;
  return "healthy" as const;
}

const DEFAULT_PRODUCT: Omit<
  MockProduct,
  "id" | "soldQuantity" | "status" | "createdAt"
> = {
  sku: "",
  name: "",
  description: "",
  brand: "MerchantOS Core",
  category: "Apparel",
  priceCents: 149_900,
  compareAtPriceCents: null,
  costCents: null,
  taxable: true,
  stock: 0,
  reorderPoint: 10,
  warehouse: DEFAULT_WAREHOUSE,
  barcode: "",
  weightGrams: 300,
  trackInventory: true,
  tags: [],
  channels: ["online"],
  variants: [],
};

function buildProductFromInput(input: ProductInput): MockProduct {
  const merged = { ...DEFAULT_PRODUCT, ...input };
  const channels = input.channels?.length
    ? input.channels
    : DEFAULT_PRODUCT.channels;

  return {
    ...merged,
    id: `prd_${crypto.randomUUID().slice(0, 8)}`,
    sku: merged.sku.trim().toUpperCase(),
    name: merged.name.trim(),
    description: merged.description.trim(),
    brand: merged.brand.trim() || DEFAULT_PRODUCT.brand,
    warehouse: input.warehouse ?? DEFAULT_PRODUCT.warehouse,
    barcode: merged.barcode.trim(),
    channels,
    soldQuantity: 0,
    status: deriveStatus(merged.stock, merged.reorderPoint),
    createdAt: new Date().toISOString(),
  };
}

function syncWarehouseStock(product: MockProduct) {
  const stockRow = db.warehouseStock.find(
    (row) => row.sku.toUpperCase() === product.sku.toUpperCase(),
  );
  if (!stockRow) return;
  stockRow.productName = product.name;
  stockRow.warehouse = product.warehouse;
  stockRow.onHand = product.stock;
  stockRow.reorderPoint = product.reorderPoint;
  stockRow.status = deriveWarehouseStatus(product.stock, product.reorderPoint);
  stockRow.updatedAt = new Date().toISOString();
}

export function productHandlers(baseUrl: string) {
  return [
    http.get(`${baseUrl}/products`, ({ request }) => {
      if (!currentUser(request)) return unauthorized();
      const params = new URL(request.url).searchParams;
      const search = params.get("search")?.trim().toLowerCase();
      const category = params.get("category");

      const matches = db.products.filter(
        (product) =>
          (!search ||
            [product.name, product.sku, product.category, product.brand].some(
              (val) => val.toLowerCase().includes(search),
            )) &&
          (!category || product.category === category),
      );
      const { items, meta } = paginate(matches, params);
      return ok(items, { meta });
    }),

    http.get(`${baseUrl}/products/:id`, ({ request, params }) => {
      if (!currentUser(request)) return unauthorized();
      const product = db.products.find((p) => p.id === params.id);
      if (!product) return notFound();
      return ok(product);
    }),

    http.post(`${baseUrl}/products`, async ({ request }) => {
      const actor = currentUser(request);
      if (!actor) return unauthorized();
      const input = (await request.json()) as ProductInput;
      const errors = validate(input);
      if (errors.length) {
        return fail(
          422,
          "VALIDATION_FAILED",
          "Check the highlighted fields.",
          errors,
        );
      }

      const product = buildProductFromInput(input);
      db.products.unshift(product);
      recordWorkspaceEvent({
        actor: actor.name,
        action: "Added product",
        resource: `${product.sku} · ${product.name}`,
        href: `/products/${product.id}`,
        activityKind: "create",
        notificationKind: "stock",
      });
      return ok(product, { status: 201 });
    }),

    http.patch(`${baseUrl}/products/:id`, async ({ request, params }) => {
      const actor = currentUser(request);
      if (!actor) return unauthorized();
      const product = db.products.find((p) => p.id === params.id);
      if (!product) return notFound();
      const input = (await request.json()) as ProductInput;
      const merged = { ...product, ...input };
      const errors = validate(merged);
      if (errors.length) {
        return fail(
          422,
          "VALIDATION_FAILED",
          "Check the highlighted fields.",
          errors,
        );
      }
      const nextStock = merged.stock;
      const nextReorder = merged.reorderPoint;
      Object.assign(product, {
        ...input,
        ...(input.sku && { sku: input.sku.trim().toUpperCase() }),
        ...(input.name && { name: input.name.trim() }),
        status: deriveStatus(nextStock, nextReorder),
      });
      syncWarehouseStock(product);
      recordWorkspaceEvent({
        actor: actor.name,
        action: "Updated product",
        resource: `${product.sku} · ${product.name}`,
        href: `/products/${product.id}`,
        activityKind: "update",
        notificationKind: "stock",
      });
      return ok(product);
    }),

    http.delete(`${baseUrl}/products/:id`, ({ request, params }) => {
      const actor = currentUser(request);
      if (!actor) return unauthorized();
      const index = db.products.findIndex((p) => p.id === params.id);
      if (index === -1) return notFound();
      const [removed] = db.products.splice(index, 1);
      recordWorkspaceEvent({
        actor: actor.name,
        action: "Removed product",
        resource: `${removed.sku} · ${removed.name}`,
        href: "/products",
        activityKind: "delete",
        notificationKind: "stock",
        severity: "warning",
      });
      return new HttpResponse(null, { status: 204 });
    }),
  ];
}
