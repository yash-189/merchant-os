import { describe, expect, it } from "vitest";
import { Routes } from "@/lib/routes";
import { resolveBreadcrumbs } from "./navigation";

describe("resolveBreadcrumbs", () => {
  it("resolves section and page for app routes", () => {
    expect(resolveBreadcrumbs(Routes.dashboard)).toEqual({
      section: "Operations",
      page: "Default",
    });
    expect(resolveBreadcrumbs(Routes.orders)).toEqual({
      section: "Commerce",
      page: "Orders",
    });
    expect(resolveBreadcrumbs(Routes.purchaseOrders)).toEqual({
      section: "Inventory",
      page: "Purchase Orders",
    });
    expect(resolveBreadcrumbs(Routes.invoices)).toEqual({
      section: "Finance",
      page: "Invoices",
    });
    expect(resolveBreadcrumbs(Routes.settings)).toEqual({
      section: "Account",
      page: "Settings",
    });
  });
});
