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

export function createProduct(http: Http, input: CreateProductInput) {
  return http.post<Product>(Endpoints.products.list, input);
}
