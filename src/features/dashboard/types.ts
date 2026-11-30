export type MetricVariant = "primary" | "secondary" | "purple";

export interface DashboardMetric {
  id: string;
  title: string;
  value: string;
  change: string;
  trend: "up" | "down";
  variant: MetricVariant;
}

export interface ProjectionPoint {
  month: string;
  actuals: number;
  projections: number;
}

export interface RevenuePoint {
  month: string;
  current: number;
  previous: number;
}

export interface LocationRevenue {
  name: string;
  valueLabel: string;
  amount: number;
  x: number;
  y: number;
}

export interface TopProduct {
  id: string;
  name: string;
  priceCents: number;
  quantity: number;
  amountCents: number;
}

export interface SalesChannel {
  name: string;
  amount: number;
  colorToken: "primary" | "indigo" | "sky" | "mint";
}

export interface DashboardOverview {
  metrics: DashboardMetric[];
  projections: ProjectionPoint[];
  revenue: {
    currentWeekTotal: number;
    previousWeekTotal: number;
    series: RevenuePoint[];
  };
  locations: LocationRevenue[];
  topProducts: TopProduct[];
  totalSales: SalesChannel[];
}
