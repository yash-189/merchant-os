import { Endpoints, type Http } from "@/lib/http";
import type { AnalyticsOverview } from "./types";

export function getAnalyticsOverview(http: Http) {
  return http.get<AnalyticsOverview>(Endpoints.analytics.overview);
}
