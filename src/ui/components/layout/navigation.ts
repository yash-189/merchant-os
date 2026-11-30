import { Routes } from "@/lib/routes";

export interface NavChildItem {
  name: string;
  href: string;
}

export interface NavItemConfig {
  id: string;
  name: string;
  icon: "pie" | "bag" | "users" | "chart" | "package" | "settings";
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
  { name: "Customers", href: Routes.customers },
  { name: "Analytics", href: Routes.analytics },
] as const;

export const SIDEBAR_SECTIONS: NavSectionConfig[] = [
  {
    id: "dashboards",
    title: "Dashboards",
    items: [
      {
        id: "default",
        name: "Default",
        icon: "pie",
        href: Routes.dashboard,
      },
      {
        id: "ecommerce",
        name: "eCommerce",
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
        id: "analytics-root",
        name: "Analytics",
        icon: "chart",
        href: Routes.analytics,
      },
    ],
  },
  {
    id: "pages",
    title: "Workspace",
    items: [
      {
        id: "customers-root",
        name: "Customers",
        icon: "users",
        href: Routes.customers,
      },
      {
        id: "products-root",
        name: "Products",
        icon: "package",
        href: Routes.products,
      },
      {
        id: "settings-root",
        name: "Settings",
        icon: "settings",
        href: Routes.settings,
      },
    ],
  },
];

export function resolveBreadcrumbs(pathname: string): {
  section: string;
  page: string;
} {
  if (pathname.startsWith(Routes.orders)) {
    return { section: "eCommerce", page: "Orders" };
  }
  if (pathname.startsWith(Routes.customers)) {
    return { section: "eCommerce", page: "Customers" };
  }
  if (pathname.startsWith(Routes.products)) {
    return { section: "eCommerce", page: "Products" };
  }
  if (pathname.startsWith(Routes.analytics)) {
    return { section: "Dashboards", page: "Analytics" };
  }
  if (pathname.startsWith(Routes.settings)) {
    return { section: "Workspace", page: "Settings" };
  }
  return { section: "Dashboards", page: "Default" };
}
