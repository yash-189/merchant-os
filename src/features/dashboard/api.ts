import { Endpoints, type Http } from "@/lib/http";
import type { DashboardOverview } from "./types";

export function getDashboardOverview(http: Http) {
  return http.get<DashboardOverview>(Endpoints.dashboard.overview);
}
