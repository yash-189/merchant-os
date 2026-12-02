"use client";

import { useQuery } from "@tanstack/react-query";
import { clientHttp } from "@/lib/http";
import { productQueries } from "../queries";
import type { ProductListParams } from "../types";

export function useProducts(params: ProductListParams) {
  return useQuery(productQueries.list(clientHttp, params));
}

export function useProduct(id: string) {
  return useQuery(productQueries.detail(clientHttp, id));
}
