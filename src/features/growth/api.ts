import { Endpoints, type Http } from "@/lib/http";
import type {
  Campaign,
  CampaignStatus,
  Discount,
  GrowthListParams,
} from "./types";

export function listCampaigns(http: Http, params: GrowthListParams) {
  return http.getPage<Campaign>(Endpoints.growth.campaigns, { params });
}

export function createCampaign(
  http: Http,
  input: { name: string; channel: string; spendCents: number },
) {
  return http.post<Campaign>(Endpoints.growth.campaigns, input);
}

export function updateCampaignStatus(
  http: Http,
  id: string,
  status: CampaignStatus,
) {
  return http.patch<Campaign>(Endpoints.growth.campaignOne(id), { status });
}

export function deleteCampaign(http: Http, id: string) {
  return http.delete(Endpoints.growth.campaignOne(id));
}

export function listDiscounts(http: Http, params: GrowthListParams) {
  return http.getPage<Discount>(Endpoints.growth.discounts, { params });
}

export function createDiscount(
  http: Http,
  input: {
    code: string;
    description: string;
    discountLabel: string;
    usageLimit: number;
  },
) {
  return http.post<Discount>(Endpoints.growth.discounts, input);
}

export function toggleDiscount(http: Http, id: string) {
  return http.patch<Discount>(Endpoints.growth.toggleDiscount(id));
}

export function deleteDiscount(http: Http, id: string) {
  return http.delete(Endpoints.growth.discountOne(id));
}
