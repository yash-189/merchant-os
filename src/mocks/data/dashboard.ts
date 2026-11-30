export interface MockProjectionPoint {
  month: string;
  actuals: number;
  projections: number;
}

export interface MockRevenuePoint {
  month: string;
  current: number;
  previous: number;
}

export interface MockLocationRevenue {
  name: string;
  valueLabel: string;
  amount: number;
  x: number;
  y: number;
}

export interface MockSalesChannel {
  name: string;
  amount: number;
  colorToken: "primary" | "indigo" | "sky" | "mint";
}

export const PROJECTIONS_VS_ACTUALS: MockProjectionPoint[] = [
  { month: "Jan", actuals: 18_000_000, projections: 2_000_000 },
  { month: "Feb", actuals: 22_000_000, projections: 3_000_000 },
  { month: "Mar", actuals: 19_000_000, projections: 3_000_000 },
  { month: "Apr", actuals: 26_000_000, projections: 2_000_000 },
  { month: "May", actuals: 16_000_000, projections: 2_000_000 },
  { month: "Jun", actuals: 24_000_000, projections: 2_000_000 },
];

export const REVENUE_SERIES: MockRevenuePoint[] = [
  { month: "Jan", current: 12_000_000, previous: 8_000_000 },
  { month: "Feb", current: 8_000_000, previous: 18_000_000 },
  { month: "Mar", current: 6_000_000, previous: 12_000_000 },
  { month: "Apr", current: 10_000_000, previous: 15_000_000 },
  { month: "May", current: 18_000_000, previous: 19_000_000 },
  { month: "Jun", current: 20_000_000, previous: 21_000_000 },
];

export const REVENUE_BY_LOCATION: MockLocationRevenue[] = [
  { name: "New York", valueLabel: "72K", amount: 72, x: 255, y: 120 },
  { name: "San Francisco", valueLabel: "39K", amount: 39, x: 155, y: 128 },
  { name: "Sydney", valueLabel: "25K", amount: 25, x: 830, y: 315 },
  { name: "Singapore", valueLabel: "61K", amount: 61, x: 745, y: 225 },
];

export const TOTAL_SALES_BREAKDOWN: MockSalesChannel[] = [
  { name: "Direct", amount: 2_48_500, colorToken: "primary" },
  { name: "Affiliate", amount: 1_12_400, colorToken: "indigo" },
  { name: "Sponsored", amount: 1_28_900, colorToken: "sky" },
  { name: "E-mail", amount: 42_600, colorToken: "mint" },
];

export const ANALYTICS_TRAFFIC_SOURCES = [
  {
    source: "Organic Search",
    sessions: 42_180,
    conversionRate: 4.2,
    revenue: 14_82_000,
  },
  {
    source: "Direct",
    sessions: 28_940,
    conversionRate: 5.1,
    revenue: 11_94_000,
  },
  {
    source: "Paid Social",
    sessions: 19_350,
    conversionRate: 2.9,
    revenue: 6_58_000,
  },
  {
    source: "Email Campaigns",
    sessions: 11_420,
    conversionRate: 6.4,
    revenue: 7_69_000,
  },
  {
    source: "Referral",
    sessions: 8_760,
    conversionRate: 3.7,
    revenue: 3_48_000,
  },
];

export const ANALYTICS_FUNNEL = [
  { stage: "Store Visits", count: 110_650, rate: 100 },
  { stage: "Product Views", count: 64_200, rate: 58 },
  { stage: "Added to Cart", count: 21_840, rate: 19.7 },
  { stage: "Checkout Started", count: 11_120, rate: 10.1 },
  { stage: "Orders Completed", count: 4_890, rate: 4.4 },
];
