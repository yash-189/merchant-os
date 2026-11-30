import { Endpoints, type Http } from "@/lib/http";
import { ORDERS_PAGE_SIZE } from "../constants";
import type { Order, OrderFilters, OrderStatus } from "../types/order.types";

export const getOrders = (http: Http, filters: OrderFilters) =>
  http.getPage<Order>(Endpoints.orders.list, {
    params: {
      page: filters.page,
      pageSize: ORDERS_PAGE_SIZE,
      search: filters.search || undefined,
      status: filters.status === "all" ? undefined : filters.status,
    },
  });

export const getOrder = (http: Http, id: string) =>
  http.get<Order>(Endpoints.orders.one(id));

export const createOrder = (
  http: Http,
  input: { customerId: string; total: number; status: OrderStatus },
) => http.post<Order>(Endpoints.orders.list, input);

export const updateOrderStatus = (
  http: Http,
  id: string,
  status: OrderStatus,
) => http.patch<Order>(Endpoints.orders.one(id), { status });

export const deleteOrder = (http: Http, id: string) =>
  http.delete(Endpoints.orders.one(id));
