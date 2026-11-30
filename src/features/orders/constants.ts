export const ORDER_STATUSES = [
  "pending",
  "paid",
  "shipped",
  "cancelled",
] as const;

export const ORDER_STATUS_FILTERS = ["all", ...ORDER_STATUSES] as const;

export const ORDERS_PAGE_SIZE = 10;
