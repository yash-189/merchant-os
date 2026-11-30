"use client";

import { useQuery } from "@tanstack/react-query";
import { clientHttp } from "@/lib/http";
import { orderQueries } from "../queries/orders.queries";
import type { OrderFilters } from "../types/order.types";

export function useOrders(filters: OrderFilters) {
  return useQuery(orderQueries.list(clientHttp, filters));
}
