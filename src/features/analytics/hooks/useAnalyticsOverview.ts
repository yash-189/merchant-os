"use client";

import { useQuery } from "@tanstack/react-query";
import { clientHttp } from "@/lib/http";
import { analyticsQueries } from "../queries";

export function useAnalyticsOverview() {
  return useQuery(analyticsQueries.overview(clientHttp));
}
