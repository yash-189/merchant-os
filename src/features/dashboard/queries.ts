import { queryOptions } from "@tanstack/react-query";
import type { Http } from "@/lib/http";
import { getDashboardOverview } from "./api";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  overview: () => [...dashboardKeys.all, "overview"] as const,
};

export const dashboardQueries = {
  overview: (http: Http) =>
    queryOptions({
      queryKey: dashboardKeys.overview(),
      queryFn: () => getDashboardOverview(http),
    }),
};
