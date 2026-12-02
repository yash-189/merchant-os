import { describe, expect, it } from "vitest";
import { parseOrderFilters, toOrderSearchParams } from "./filters";

describe("order filters", () => {
  it("parses valid query params and falls back cleanly on invalid ones", () => {
    expect(
      parseOrderFilters({ search: " alice ", status: "paid", page: "3" }),
    ).toEqual({
      search: "alice",
      status: "paid",
      page: 3,
    });

    expect(parseOrderFilters({ status: "bogus", page: "-2" })).toEqual({
      search: "",
      status: "all",
      page: 1,
    });
  });

  it("serializes non-default filters", () => {
    const params = toOrderSearchParams({
      search: "1001",
      status: "shipped",
      page: 2,
    });
    expect(params.toString()).toBe("search=1001&status=shipped&page=2");
  });
});
