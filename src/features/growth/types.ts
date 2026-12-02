export type CampaignStatus = "active" | "scheduled" | "paused" | "completed";
export type DiscountStatus = "active" | "scheduled" | "expired";

export interface Campaign {
  id: string;
  name: string;
  channel: string;
  spendCents: number;
  revenueCents: number;
  conversions: number;
  status: CampaignStatus;
}

export interface Discount {
  id: string;
  code: string;
  description: string;
  discountLabel: string;
  usedCount: number;
  usageLimit: number;
  expiresAt: string;
  status: DiscountStatus;
}

export interface GrowthListParams {
  page: number;
  search?: string;
  status?: string;
}
