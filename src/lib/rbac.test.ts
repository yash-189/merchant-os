import { describe, expect, it } from "vitest";
import { canAccessRoute, hasRole, normalizeRole, roleLabel } from "./rbac";
import { Routes } from "./routes";

describe("rbac", () => {
  it("normalizes demo account role labels into RoleKey", () => {
    expect(normalizeRole("Full workspace access")).toBe("admin");
    expect(normalizeRole("Operations Admin")).toBe("admin");
    expect(normalizeRole("Owner")).toBe("admin");
    expect(normalizeRole("Orders & inventory")).toBe("catalog_manager");
    expect(normalizeRole("Catalog Manager")).toBe("catalog_manager");
    expect(normalizeRole("Finance Analyst")).toBe("finance_analyst");
  });

  it("formats readable labels for normalized roles", () => {
    expect(roleLabel("Full workspace access")).toBe("Operations Admin");
    expect(roleLabel("Orders & inventory")).toBe("Catalog Manager");
    expect(roleLabel("Finance Analyst")).toBe("Finance Analyst");
  });

  it("restricts finance, growth, and governance routes for catalog managers", () => {
    expect(canAccessRoute("Orders & inventory", Routes.dashboard)).toBe(true);
    expect(canAccessRoute("Orders & inventory", Routes.orders)).toBe(true);
    expect(canAccessRoute("Orders & inventory", Routes.products)).toBe(true);
    expect(canAccessRoute("Orders & inventory", Routes.inventory)).toBe(true);
    expect(canAccessRoute("Orders & inventory", Routes.purchaseOrders)).toBe(
      true,
    );

    expect(canAccessRoute("Orders & inventory", Routes.invoices)).toBe(false);
    expect(canAccessRoute("Orders & inventory", Routes.payouts)).toBe(false);
    expect(canAccessRoute("Orders & inventory", Routes.campaigns)).toBe(false);
    expect(canAccessRoute("Orders & inventory", Routes.discounts)).toBe(false);
    expect(canAccessRoute("Orders & inventory", Routes.team)).toBe(false);
    expect(canAccessRoute("Orders & inventory", Routes.auditLog)).toBe(false);
    expect(canAccessRoute("Orders & inventory", Routes.settings)).toBe(false);
  });

  it("grants full route access to admin and finance access to finance analysts", () => {
    expect(canAccessRoute("Full workspace access", Routes.team)).toBe(true);
    expect(canAccessRoute("Full workspace access", Routes.invoices)).toBe(true);
    expect(canAccessRoute("Full workspace access", Routes.settings)).toBe(true);

    expect(canAccessRoute("Finance Analyst", Routes.invoices)).toBe(true);
    expect(canAccessRoute("Finance Analyst", Routes.payouts)).toBe(true);
    expect(canAccessRoute("Finance Analyst", Routes.auditLog)).toBe(true);
    expect(canAccessRoute("Finance Analyst", Routes.inventory)).toBe(false);
    expect(canAccessRoute("Finance Analyst", Routes.team)).toBe(false);
  });

  it("checks role membership cleanly", () => {
    expect(hasRole("Catalog Manager", ["admin", "catalog_manager"])).toBe(true);
    expect(hasRole("Catalog Manager", ["admin"])).toBe(false);
  });
});
