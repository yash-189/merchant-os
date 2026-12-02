export interface AnalyticsSummary {
  sessions: number;
  conversionRate: number;
  averageOrderValueCents: number;
  repeatCustomerRate: number;
}

export interface TrafficSource {
  source: string;
  sessions: number;
  conversionRate: number;
  revenue: number;
}

export interface FunnelStage {
  stage: string;
  count: number;
  rate: number;
}

export interface AnalyticsRevenuePoint {
  month: string;
  current: number;
  previous: number;
}

export interface AnalyticsOverview {
  summary: AnalyticsSummary;
  trafficSources: TrafficSource[];
  funnel: FunnelStage[];
  revenueSeries: AnalyticsRevenuePoint[];
}
