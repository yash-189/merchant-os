export const Endpoints = {
  auth: {
    login: "/auth/login",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    me: "/auth/me",
  },
  dashboard: {
    overview: "/dashboard/overview",
  },
  analytics: {
    overview: "/analytics/overview",
  },
  workspace: {
    feed: "/workspace/feed",
    settings: "/workspace/settings",
    readNotification: (id: string) =>
      `/workspace/notifications/${encodeURIComponent(id)}/read`,
    readAllNotifications: "/workspace/notifications/read-all",
  },
  products: {
    list: "/products",
    one: (id: string) => `/products/${encodeURIComponent(id)}`,
  },
  customers: {
    list: "/customers",
    one: (id: string) => `/customers/${encodeURIComponent(id)}`,
  },
  orders: {
    list: "/orders",
    one: (id: string) => `/orders/${encodeURIComponent(id)}`,
    payments: (id: string) => `/orders/${encodeURIComponent(id)}/payments`,
  },
  inventory: {
    stock: "/inventory/stock",
    stockOne: (id: string) => `/inventory/stock/${encodeURIComponent(id)}`,
    restock: (id: string) =>
      `/inventory/stock/${encodeURIComponent(id)}/restock`,
    purchaseOrders: "/inventory/purchase-orders",
    purchaseOrderOne: (id: string) =>
      `/inventory/purchase-orders/${encodeURIComponent(id)}`,
    suppliers: "/inventory/suppliers",
    supplierOne: (id: string) =>
      `/inventory/suppliers/${encodeURIComponent(id)}`,
  },
  finance: {
    invoices: "/finance/invoices",
    invoiceOne: (id: string) => `/finance/invoices/${encodeURIComponent(id)}`,
    payouts: "/finance/payouts",
    payoutOne: (id: string) => `/finance/payouts/${encodeURIComponent(id)}`,
  },
  growth: {
    campaigns: "/growth/campaigns",
    campaignOne: (id: string) => `/growth/campaigns/${encodeURIComponent(id)}`,
    discounts: "/growth/discounts",
    discountOne: (id: string) => `/growth/discounts/${encodeURIComponent(id)}`,
    toggleDiscount: (id: string) =>
      `/growth/discounts/${encodeURIComponent(id)}/toggle`,
  },
  governance: {
    team: "/governance/team",
    teamOne: (id: string) => `/governance/team/${encodeURIComponent(id)}`,
    auditLog: "/governance/audit-log",
  },
} as const;
