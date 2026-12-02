"use client";

import { EmptyState } from "@/ui/components/feedback/EmptyState";
import { ErrorState } from "@/ui/components/feedback/ErrorState";
import { Skeleton } from "@/ui/primitives/skeleton";
import { useDashboardOverview } from "../hooks/useDashboardOverview";
import { MetricCard } from "./MetricCard";
import { ProjectionChart } from "./ProjectionChart";
import { RevenueByLocationChart } from "./RevenueByLocationChart";
import { RevenueChart } from "./RevenueChart";
import { TopSellingProducts } from "./TopSellingProducts";
import { TotalSalesChart } from "./TotalSalesChart";

export function DashboardScreen() {
  const { data, isPending, isError, refetch } = useDashboardOverview();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-semibold text-sm tracking-tight">eCommerce</h1>

      {isPending && <DashboardSkeleton />}
      {isError && (
        <ErrorState
          title="Couldn't load dashboard metrics"
          onRetry={() => refetch()}
        />
      )}
      {!isPending && !isError && !data && (
        <EmptyState title="No dashboard metrics available" />
      )}
      {data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4 lg:gap-7">
          <div className="col-span-1 grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2 sm:gap-6 lg:gap-7">
            {data.metrics.map((metric) => (
              <MetricCard key={metric.id} metric={metric} />
            ))}
          </div>

          <div className="col-span-1 sm:col-span-2">
            <ProjectionChart data={data.projections} />
          </div>

          <div className="col-span-1 sm:col-span-2 lg:col-span-3">
            <RevenueChart
              currentWeekTotal={data.revenue.currentWeekTotal}
              previousWeekTotal={data.revenue.previousWeekTotal}
              series={data.revenue.series}
            />
          </div>

          <div className="col-span-1 sm:col-span-2 lg:col-span-1">
            <RevenueByLocationChart locations={data.locations} />
          </div>

          <div className="col-span-1 sm:col-span-2 lg:col-span-3">
            <TopSellingProducts products={data.topProducts} />
          </div>

          <div className="col-span-1 sm:col-span-2 lg:col-span-1">
            <TotalSalesChart channels={data.totalSales} />
          </div>
        </div>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
      <div className="grid grid-cols-2 gap-6 lg:col-span-2">
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
      </div>
      <Skeleton className="h-64 rounded-2xl lg:col-span-2" />
      <Skeleton className="h-72 rounded-2xl lg:col-span-3" />
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  );
}
