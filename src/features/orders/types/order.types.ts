import type { Customer } from "@/features/customers";
import type { ORDER_STATUS_FILTERS, ORDER_STATUSES } from "../constants";

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderStatusFilter = (typeof ORDER_STATUS_FILTERS)[number];

export interface OrderFilters {
  search: string;
  status: OrderStatusFilter;
  page: number;
}

export interface OrderLineItem {
  sku: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
}

export interface Order {
  id: string;
  number: string;
  status: OrderStatus;
  total: number;
  subtotalCents?: number;
  shippingCents?: number;
  taxCents?: number;
  items?: OrderLineItem[];
  shippingAddress?: {
    line1: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  fulfillment?: {
    warehouse: string;
    carrier: string;
    trackingNumber: string;
  };
  createdAt: string;
  customer: Pick<Customer, "id" | "name" | "email"> & { company?: string };
}
