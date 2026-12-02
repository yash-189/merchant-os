import { Routes } from "./routes";

export type RoleKey = "admin" | "catalog_manager" | "finance_analyst";

export interface CurrentUser {
  id: string;
  name: string;
  role: string;
  email: string;
}

const ALL_ROLES: readonly RoleKey[] = [
  "admin",
  "catalog_manager",
  "finance_analyst",
];

// Longest prefixes are matched first inside canAccessRoute.
const ROUTE_ACCESS_RULES: readonly {
  prefix: string;
  roles: readonly RoleKey[];
}[] = [
  { prefix: Routes.purchaseOrders, roles: ["admin", "catalog_manager"] },
  { prefix: Routes.suppliers, roles: ["admin", "catalog_manager"] },
  { prefix: Routes.inventory, roles: ["admin", "catalog_manager"] },
  { prefix: Routes.payouts, roles: ["admin", "finance_analyst"] },
  { prefix: Routes.invoices, roles: ["admin", "finance_analyst"] },
  { prefix: Routes.customers, roles: ["admin", "catalog_manager"] },
  { prefix: Routes.products, roles: ["admin", "catalog_manager"] },
  { prefix: Routes.orders, roles: ALL_ROLES },
  { prefix: Routes.analytics, roles: ALL_ROLES },
  { prefix: Routes.campaigns, roles: ["admin"] },
  { prefix: Routes.discounts, roles: ["admin"] },
  { prefix: Routes.team, roles: ["admin"] },
  { prefix: Routes.auditLog, roles: ["admin", "finance_analyst"] },
  { prefix: Routes.settings, roles: ["admin"] },
  { prefix: Routes.dashboard, roles: ALL_ROLES },
];

export function normalizeRole(role?: string | null): RoleKey {
  const value = role?.trim().toLowerCase() ?? "";
  if (
    value.includes("catalog") ||
    value.includes("orders & inventory") ||
    value === "catalog_manager"
  ) {
    return "catalog_manager";
  }
  if (value.includes("finance") || value === "finance_analyst") {
    return "finance_analyst";
  }
  return "admin";
}

export function roleLabel(role?: string | null): string {
  const key = normalizeRole(role);
  if (key === "catalog_manager") return "Catalog Manager";
  if (key === "finance_analyst") return "Finance Analyst";
  return "Operations Admin";
}

export function hasRole(
  role: string | null | undefined,
  allowed: readonly RoleKey[],
): boolean {
  return allowed.includes(normalizeRole(role));
}

export function canAccessRoute(
  role: string | null | undefined,
  pathname: string,
): boolean {
  const key = normalizeRole(role);
  const match = [...ROUTE_ACCESS_RULES]
    .sort((a, b) => b.prefix.length - a.prefix.length)
    .find(
      (rule) =>
        pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`),
    );

  if (!match) return true;
  return match.roles.includes(key);
}
