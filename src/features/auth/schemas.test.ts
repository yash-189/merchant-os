import { describe, expect, it } from "vitest";
import { loginSchema } from "./schemas";

describe("loginSchema", () => {
  it("trims and lowercases email", () => {
    const result = loginSchema.safeParse({
      email: "  Demo@MerchantOS.com ",
      password: "MerchantOS#2026",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("demo@merchantos.com");
    }
  });

  it("rejects invalid emails and short passwords", () => {
    const badEmail = loginSchema.safeParse({
      email: "not-an-email",
      password: "MerchantOS#2026",
    });
    expect(badEmail.success).toBe(false);

    const shortPassword = loginSchema.safeParse({
      email: "demo@merchantos.com",
      password: "123",
    });
    expect(shortPassword.success).toBe(false);
  });
});
