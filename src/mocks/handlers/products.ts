import { HttpResponse, http } from "msw";
import { currentUser } from "../auth";
import type { MockProduct, MockProductStatus } from "../data/products";
import { db } from "../db";
import { paginate } from "../paginate";
import { fail, ok } from "../respond";

type ProductInput = Partial<
  Pick<MockProduct, "sku" | "name" | "category" | "priceCents" | "stock">
>;

const unauthorized = () => fail(401, "UNAUTHORIZED", "Sign in to continue.");
const notFound = () => fail(404, "NOT_FOUND", "Product not found.");

function deriveStatus(stock: number): MockProductStatus {
  if (stock <= 0) return "out_of_stock";
  if (stock <= 10) return "low_stock";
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
            [product.name, product.sku, product.category].some((val) =>
              val.toLowerCase().includes(search),
            )) &&
          (!category || product.category === category),
      );
      const { items, meta } = paginate(matches, params);
      return ok(items, { meta });
    }),

    http.post(`${baseUrl}/products`, async ({ request }) => {
      if (!currentUser(request)) return unauthorized();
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

      const stock = input.stock ?? 0;
      const product: MockProduct = {
        id: `prd_${crypto.randomUUID().slice(0, 8)}`,
        sku: input.sku?.trim().toUpperCase() ?? "",
        name: input.name?.trim() ?? "",
        category: input.category ?? "Apparel",
        priceCents: input.priceCents ?? 1000,
        stock,
        soldQuantity: 0,
        status: deriveStatus(stock),
        createdAt: new Date().toISOString(),
      };
      db.products.unshift(product);
      return ok(product, { status: 201 });
    }),

    http.delete(`${baseUrl}/products/:id`, ({ request, params }) => {
      if (!currentUser(request)) return unauthorized();
      const index = db.products.findIndex((p) => p.id === params.id);
      if (index === -1) return notFound();
      db.products.splice(index, 1);
      return new HttpResponse(null, { status: 204 });
    }),
  ];
}
