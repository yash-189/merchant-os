import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { Http } from "@/lib/http";
import { listCampaigns, listDiscounts } from "./api";
import type { GrowthListParams } from "./types";

export const growthKeys = {
  all: ["growth"] as const,
  campaigns: (params: GrowthListParams) =>
    [...growthKeys.all, "campaigns", params] as const,
  discounts: (params: GrowthListParams) =>
    [...growthKeys.all, "discounts", params] as const,
};

export const growthQueries = {
  campaigns: (http: Http, params: GrowthListParams) =>
    queryOptions({
      queryKey: growthKeys.campaigns(params),
      queryFn: () => listCampaigns(http, params),
      placeholderData: keepPreviousData,
    }),
  discounts: (http: Http, params: GrowthListParams) =>
    queryOptions({
      queryKey: growthKeys.discounts(params),
      queryFn: () => listDiscounts(http, params),
      placeholderData: keepPreviousData,
    }),
};
