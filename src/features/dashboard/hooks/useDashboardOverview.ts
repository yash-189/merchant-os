"use client";

import { useQuery } from "@tanstack/react-query";
import { clientHttp } from "@/lib/http";
import { dashboardQueries } from "../queries";

export function useDashboardOverview() {
  return useQuery(dashboardQueries.overview(clientHttp));
}
