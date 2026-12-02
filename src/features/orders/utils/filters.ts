import { ORDER_STATUS_FILTERS } from "../constants";
import type { OrderFilters, OrderStatusFilter } from "../types/order.types";

type SearchParamsLike =
  | URLSearchParams
  | Record<string, string | string[] | undefined>;

function readParam(source: SearchParamsLike, key: string) {
  const value =
    source instanceof URLSearchParams ? source.get(key) : source[key];
  return (Array.isArray(value) ? value[0] : value) ?? undefined;
}

export function parseOrderFilters(source: SearchParamsLike): OrderFilters {
  const status = readParam(source, "status");
  const page = Number(readParam(source, "page"));

  return {
    search: readParam(source, "search")?.trim() ?? "",
    status: ORDER_STATUS_FILTERS.includes(status as OrderStatusFilter)
      ? (status as OrderStatusFilter)
      : "all",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export function toOrderSearchParams(filters: OrderFilters) {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.status !== "all") params.set("status", filters.status);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params;
}
