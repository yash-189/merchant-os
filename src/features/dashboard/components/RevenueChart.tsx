"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrencyAmount } from "@/shared/utils/formatMoney";
import { Card, CardContent } from "@/ui/primitives/card";
import { formatMillions } from "../constants";
import type { RevenuePoint } from "../types";

interface RevenueChartProps {
  currentWeekTotal: number;
  previousWeekTotal: number;
  series: RevenuePoint[];
}

export function RevenueChart({
  currentWeekTotal,
  previousWeekTotal,
  series,
}: RevenueChartProps) {
  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 className="font-semibold text-sm">Revenue</h2>
          <span className="hidden text-muted-foreground sm:inline">|</span>
          <div className="flex items-center gap-2 text-xs">
            <span className="size-1.5 rounded-full bg-foreground" />
            <span className="text-muted-foreground">Current Week</span>
            <span className="font-semibold tabular-nums">
              {formatCurrencyAmount(currentWeekTotal)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="size-1.5 rounded-full bg-byewind-cyan" />
            <span className="text-muted-foreground">Previous Week</span>
            <span className="font-semibold tabular-nums">
              {formatCurrencyAmount(previousWeekTotal)}
            </span>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={series}
              margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
            >
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={formatMillions}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <Tooltip
                formatter={(value) => formatMillions(Number(value))}
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  borderColor: "var(--border)",
                  borderRadius: "0.75rem",
                  fontSize: "12px",
                }}
              />
              <Line
                type="monotone"
                dataKey="current"
                name="Current Week"
                stroke="var(--foreground)"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="previous"
                name="Previous Week"
                stroke="var(--byewind-cyan)"
                strokeWidth={2.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
