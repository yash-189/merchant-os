import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/ui/primitives/card";
import type { DashboardMetric, MetricVariant } from "../types";

const VARIANT_CLASSES: Record<MetricVariant, string> = {
  primary: "bg-byewind-blue text-neutral-900",
  secondary: "bg-surface-card text-foreground",
  purple: "bg-byewind-purple text-neutral-900",
};

interface MetricCardProps {
  metric: DashboardMetric;
}

export function MetricCard({ metric }: MetricCardProps) {
  const TrendIcon = metric.trend === "up" ? TrendingUp : TrendingDown;

  return (
    <Card
      className={cn(
        "min-h-28 justify-between",
        VARIANT_CLASSES[metric.variant],
      )}
    >
      <CardContent className="flex h-full flex-col justify-between gap-3 p-5 sm:p-6">
        <p className="font-semibold text-sm">{metric.title}</p>
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-2xl tabular-nums tracking-tight">
            {metric.value}
          </span>
          <span className="inline-flex items-center gap-1 text-xs tabular-nums">
            <span>{metric.change}</span>
            <TrendIcon className="size-3.5" />
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
