import { describe, expect, it } from "vitest";
import { Routes } from "@/lib/routes";
import { resolveBreadcrumbs } from "./navigation";

describe("resolveBreadcrumbs", () => {
  it("resolves section and page for app routes", () => {
    expect(resolveBreadcrumbs(Routes.dashboard)).toEqual({
      section: "Dashboards",
      page: "Default",
    });
    expect(resolveBreadcrumbs(Routes.orders)).toEqual({
      section: "eCommerce",
      page: "Orders",
    });
    expect(resolveBreadcrumbs(Routes.products)).toEqual({
      section: "eCommerce",
      page: "Products",
    });
    expect(resolveBreadcrumbs(Routes.settings)).toEqual({
      section: "Workspace",
      page: "Settings",
    });
  });
});
