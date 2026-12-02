import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { Http } from "@/lib/http";
import { listPurchaseOrders, listSuppliers, listWarehouseStock } from "./api";
import type { InventoryListParams } from "./types";

export const inventoryKeys = {
  all: ["inventory"] as const,
  stock: (params: InventoryListParams) =>
    [...inventoryKeys.all, "stock", params] as const,
  purchaseOrders: (params: InventoryListParams) =>
    [...inventoryKeys.all, "purchase-orders", params] as const,
  suppliers: (params: InventoryListParams) =>
    [...inventoryKeys.all, "suppliers", params] as const,
};

export const inventoryQueries = {
  stock: (http: Http, params: InventoryListParams) =>
    queryOptions({
      queryKey: inventoryKeys.stock(params),
      queryFn: () => listWarehouseStock(http, params),
      placeholderData: keepPreviousData,
    }),
  purchaseOrders: (http: Http, params: InventoryListParams) =>
    queryOptions({
      queryKey: inventoryKeys.purchaseOrders(params),
      queryFn: () => listPurchaseOrders(http, params),
      placeholderData: keepPreviousData,
    }),
  suppliers: (http: Http, params: InventoryListParams) =>
    queryOptions({
      queryKey: inventoryKeys.suppliers(params),
      queryFn: () => listSuppliers(http, params),
      placeholderData: keepPreviousData,
    }),
};
