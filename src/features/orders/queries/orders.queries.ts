import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { Http } from "@/lib/http";
import { getOrder, getOrders } from "../api/orders.api";
import type { OrderFilters } from "../types/order.types";
import { orderKeys } from "./keys";

export const orderQueries = {
  list: (http: Http, filters: OrderFilters) =>
    queryOptions({
      queryKey: orderKeys.list(filters),
      queryFn: () => getOrders(http, filters),
      placeholderData: keepPreviousData,
    }),
  detail: (http: Http, id: string) =>
    queryOptions({
      queryKey: orderKeys.detail(id),
      queryFn: () => getOrder(http, id),
    }),
};
