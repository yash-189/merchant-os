import { queryOptions } from "@tanstack/react-query";
import type { Http } from "@/lib/http";
import { getAnalyticsOverview } from "./api";

export const analyticsKeys = {
  all: ["analytics"] as const,
  overview: () => [...analyticsKeys.all, "overview"] as const,
};

export const analyticsQueries = {
  overview: (http: Http) =>
    queryOptions({
      queryKey: analyticsKeys.overview(),
      queryFn: () => getAnalyticsOverview(http),
    }),
};
