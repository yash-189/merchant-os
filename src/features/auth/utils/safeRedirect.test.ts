import { describe, expect, it } from "vitest";
import { Routes } from "@/lib/routes";
import { safeRedirectPath } from "./safeRedirect";

describe("safeRedirectPath", () => {
  it("allows valid internal relative paths", () => {
    expect(safeRedirectPath("/orders")).toBe("/orders");
    expect(safeRedirectPath("/orders?status=paid&page=2")).toBe(
      "/orders?status=paid&page=2",
    );
  });

  it("blocks open-redirect and login-loop targets", () => {
    expect(safeRedirectPath(undefined)).toBe(Routes.dashboard);
    expect(safeRedirectPath("")).toBe(Routes.dashboard);
    expect(safeRedirectPath("https://evil.com")).toBe(Routes.dashboard);
    expect(safeRedirectPath("//evil.com/path")).toBe(Routes.dashboard);
    expect(safeRedirectPath("/\\evil.com")).toBe(Routes.dashboard);
    expect(safeRedirectPath(Routes.login)).toBe(Routes.dashboard);
    expect(safeRedirectPath(`${Routes.login}?next=/orders`)).toBe(
      Routes.dashboard,
    );
  });
});
