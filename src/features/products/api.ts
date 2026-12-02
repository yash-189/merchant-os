import { Endpoints, type Http } from "@/lib/http";
import type { CreateProductInput, Product, ProductListParams } from "./types";

export function listProducts(http: Http, params: ProductListParams) {
  return http.getPage<Product>(Endpoints.products.list, {
    params: {
      page: params.page,
      search: params.search || undefined,
      category: params.category || undefined,
    },
  });
}

export function getProduct(http: Http, id: string) {
  return http.get<Product>(Endpoints.products.one(id));
}

export function createProduct(http: Http, input: CreateProductInput) {
  return http.post<Product>(Endpoints.products.list, input);
}

export function updateProduct(
  http: Http,
  id: string,
  input: Partial<CreateProductInput>,
) {
  return http.patch<Product>(Endpoints.products.one(id), input);
}

export function deleteProduct(http: Http, id: string) {
  return http.delete(Endpoints.products.one(id));
}
