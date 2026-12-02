import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { Http } from "@/lib/http";
import { getProduct, listProducts } from "./api";
import type { ProductListParams } from "./types";

export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (params: ProductListParams) =>
    [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
};

export const productQueries = {
  list: (http: Http, params: ProductListParams) =>
    queryOptions({
      queryKey: productKeys.list(params),
      queryFn: () => listProducts(http, params),
      placeholderData: keepPreviousData,
    }),
  detail: (http: Http, id: string) =>
    queryOptions({
      queryKey: productKeys.detail(id),
      queryFn: () => getProduct(http, id),
    }),
};
