import type { Customer } from "@/features/customers";
import type { ORDER_STATUS_FILTERS, ORDER_STATUSES } from "../constants";

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderStatusFilter = (typeof ORDER_STATUS_FILTERS)[number];

export interface OrderFilters {
  search: string;
  status: OrderStatusFilter;
  page: number;
}

export interface Order {
  id: string;
  number: string;
  status: OrderStatus;
  // Amounts are in cents, as the backend sends them.
  total: number;
  createdAt: string;
  customer: Pick<Customer, "id" | "name" | "email">;
}
