import { Routes } from "@/lib/routes";

export interface NavChildItem {
  name: string;
  href: string;
}

export type NavIconKey =
  | "pie"
  | "bag"
  | "boxes"
  | "wallet"
  | "megaphone"
  | "shield"
  | "settings";

export interface NavItemConfig {
  id: string;
  name: string;
  icon: NavIconKey;
  href?: string;
  defaultExpanded?: boolean;
  children?: NavChildItem[];
}

export interface NavSectionConfig {
  id: string;
  title: string;
  items: NavItemConfig[];
}

export const SIDEBAR_FAVORITES = [
  { name: "Overview", href: Routes.dashboard },
  { name: "Orders", href: Routes.orders },
] as const;

export const SIDEBAR_RECENTLY = [
  { name: "Stock & Warehouses", href: Routes.inventory },
  { name: "Invoices", href: Routes.invoices },
] as const;

export const SIDEBAR_SECTIONS: NavSectionConfig[] = [
  {
    id: "operations",
    title: "Operations",
    items: [
      {
        id: "default",
        name: "Default",
        icon: "pie",
        href: Routes.dashboard,
      },
      {
        id: "commerce",
        name: "Commerce",
        icon: "bag",
        defaultExpanded: true,
        children: [
          { name: "Dashboard", href: Routes.dashboard },
          { name: "Orders", href: Routes.orders },
          { name: "Customers", href: Routes.customers },
          { name: "Products", href: Routes.products },
          { name: "Analytics", href: Routes.analytics },
        ],
      },
      {
        id: "inventory",
        name: "Inventory",
        icon: "boxes",
        children: [
          { name: "Stock & Warehouses", href: Routes.inventory },
          { name: "Purchase Orders", href: Routes.purchaseOrders },
          { name: "Suppliers", href: Routes.suppliers },
        ],
      },
      {
        id: "finance",
        name: "Finance",
        icon: "wallet",
        children: [
          { name: "Invoices", href: Routes.invoices },
          { name: "Payouts", href: Routes.payouts },
        ],
      },
    ],
  },
  {
    id: "workspace",
    title: "Workspace",
    items: [
      {
        id: "growth",
        name: "Growth",
        icon: "megaphone",
        defaultExpanded: true,
        children: [
          { name: "Campaigns", href: Routes.campaigns },
          { name: "Discounts", href: Routes.discounts },
        ],
      },
      {
        id: "governance",
        name: "Account",
        icon: "shield",
        children: [
          { name: "Team & Roles", href: Routes.team },
          { name: "Audit Log", href: Routes.auditLog },
          { name: "Settings", href: Routes.settings },
        ],
      },
    ],
  },
];

const BREADCRUMB_RULES: {
  prefix: string;
  section: string;
  page: string;
}[] = [
  { prefix: Routes.orders, section: "Commerce", page: "Orders" },
  { prefix: Routes.customers, section: "Commerce", page: "Customers" },
  { prefix: Routes.products, section: "Commerce", page: "Products" },
  { prefix: Routes.analytics, section: "Commerce", page: "Analytics" },
  {
    prefix: Routes.purchaseOrders,
    section: "Inventory",
    page: "Purchase Orders",
  },
  { prefix: Routes.suppliers, section: "Inventory", page: "Suppliers" },
  { prefix: Routes.inventory, section: "Inventory", page: "Stock" },
  { prefix: Routes.payouts, section: "Finance", page: "Payouts" },
  { prefix: Routes.invoices, section: "Finance", page: "Invoices" },
  { prefix: Routes.campaigns, section: "Growth", page: "Campaigns" },
  { prefix: Routes.discounts, section: "Growth", page: "Discounts" },
  { prefix: Routes.team, section: "Account", page: "Team & Roles" },
  { prefix: Routes.auditLog, section: "Account", page: "Audit Log" },
  { prefix: Routes.settings, section: "Account", page: "Settings" },
];

export function resolveBreadcrumbs(pathname: string): {
  section: string;
  page: string;
} {
  const match = BREADCRUMB_RULES.find((rule) =>
    pathname.startsWith(rule.prefix),
  );
  if (match) {
    return { section: match.section, page: match.page };
  }
  return { section: "Operations", page: "Default" };
}
