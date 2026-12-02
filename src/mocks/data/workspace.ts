export interface MockNotification {
  id: string;
  kind: "order" | "stock" | "user" | "system";
  title: string;
  href: string;
  timestamp: string;
  unread: boolean;
}

export interface MockActivity {
  id: string;
  kind: "create" | "update" | "delete" | "alert";
  title: string;
  href: string;
  timestamp: string;
}

export const notifications: MockNotification[] = [
  {
    id: "ntf_1",
    kind: "stock",
    title: "Low stock alert: BW-103 (9 left)",
    href: "/inventory",
    timestamp: "Just now",
    unread: true,
  },
  {
    id: "ntf_2",
    kind: "user",
    title: "New customer registered",
    href: "/customers",
    timestamp: "59 minutes ago",
    unread: true,
  },
  {
    id: "ntf_3",
    kind: "order",
    title: "PO #4080 shipment delayed",
    href: "/inventory/purchase-orders",
    timestamp: "3 hours ago",
    unread: false,
  },
  {
    id: "ntf_4",
    kind: "system",
    title: "Invoice INV-9039 is overdue",
    href: "/finance",
    timestamp: "Today, 11:59 AM",
    unread: false,
  },
];

export const activities: MockActivity[] = [
  {
    id: "act_1",
    kind: "update",
    title: "Updated Order #1003 to Shipped",
    href: "/orders",
    timestamp: "Just now",
  },
  {
    id: "act_2",
    kind: "create",
    title: "Settled batch STL-2026-118",
    href: "/finance/payouts",
    timestamp: "59 minutes ago",
  },
  {
    id: "act_3",
    kind: "alert",
    title: "Flagged delayed PO #4080",
    href: "/inventory/purchase-orders",
    timestamp: "4 hours ago",
  },
  {
    id: "act_4",
    kind: "update",
    title: "Adjusted stock for SKU BW-103",
    href: "/inventory",
    timestamp: "Today, 11:59 AM",
  },
];
