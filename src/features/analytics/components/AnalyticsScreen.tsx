"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  formatCount,
  formatCurrencyAmount,
  formatMoney,
} from "@/shared/utils/formatMoney";
import { EmptyState } from "@/ui/components/feedback/EmptyState";
import { ErrorState } from "@/ui/components/feedback/ErrorState";
import { Card, CardContent } from "@/ui/primitives/card";
import { Skeleton } from "@/ui/primitives/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/primitives/table";
import { useAnalyticsOverview } from "../hooks/useAnalyticsOverview";

export function AnalyticsScreen() {
  const { data, isPending, isError, refetch } = useAnalyticsOverview();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-semibold text-sm tracking-tight">Analytics</h1>
        <p className="text-muted-foreground text-xs">
          Store conversion funnel, acquisition channels, and cohort retention.
        </p>
      </div>

      {isPending && <Skeleton className="h-96 w-full rounded-2xl" />}
      {isError && (
        <ErrorState title="Couldn't load analytics" onRetry={() => refetch()} />
      )}
      {!isPending && !isError && !data && (
        <EmptyState title="No analytics data available" />
      )}
      {data && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            <KpiCard
              title="Sessions"
              value={formatCount(data.summary.sessions)}
              tone="bg-byewind-blue text-neutral-900"
            />
            <KpiCard
              title="Conversion Rate"
              value={`${data.summary.conversionRate}%`}
              tone="bg-surface-card text-foreground"
            />
            <KpiCard
              title="Avg. Order Value"
              value={formatMoney(data.summary.averageOrderValueCents)}
              tone="bg-surface-card text-foreground"
            />
            <KpiCard
              title="Repeat Customers"
              value={`${data.summary.repeatCustomerRate}%`}
              tone="bg-byewind-purple text-neutral-900"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="flex flex-col gap-4 p-6">
                <h2 className="font-semibold text-sm">Conversion Funnel</h2>
                <div className="space-y-3">
                  {data.funnel.map((stage) => (
                    <div key={stage.stage} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span>{stage.stage}</span>
                        <span className="font-medium tabular-nums">
                          {formatCount(stage.count)} ({stage.rate}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-byewind-cyan/20">
                        <div
                          className="h-full rounded-full bg-byewind-cyan"
                          style={{ width: `${stage.rate}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex flex-col gap-4 p-6">
                <h2 className="font-semibold text-sm">
                  Monthly Revenue Comparison
                </h2>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.revenueSeries}
                      margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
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
                        tickFormatter={(v) =>
                          `${Math.round(Number(v) / 1_000_000)}M`
                        }
                        tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                      />
                      <Tooltip
                        formatter={(v) =>
                          `${Math.round(Number(v) / 1_000_000)}M`
                        }
                        contentStyle={{
                          backgroundColor: "var(--popover)",
                          borderColor: "var(--border)",
                          borderRadius: "0.75rem",
                          fontSize: "12px",
                        }}
                      />
                      <Bar
                        dataKey="current"
                        name="Current"
                        fill="var(--byewind-indigo)"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="previous"
                        name="Previous"
                        fill="var(--byewind-cyan)"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="flex flex-col gap-4 p-6">
              <h2 className="font-semibold text-sm">Traffic Sources</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Channel</TableHead>
                    <TableHead className="text-right text-xs">
                      Sessions
                    </TableHead>
                    <TableHead className="text-right text-xs">
                      Conv. Rate
                    </TableHead>
                    <TableHead className="text-right text-xs">
                      Revenue
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.trafficSources.map((row) => (
                    <TableRow key={row.source}>
                      <TableCell className="font-medium text-xs sm:text-sm">
                        {row.source}
                      </TableCell>
                      <TableCell className="text-right text-xs tabular-nums sm:text-sm">
                        {formatCount(row.sessions)}
                      </TableCell>
                      <TableCell className="text-right text-xs tabular-nums sm:text-sm">
                        {row.conversionRate}%
                      </TableCell>
                      <TableCell className="text-right font-medium text-xs tabular-nums sm:text-sm">
                        {formatCurrencyAmount(row.revenue)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function KpiCard({
  title,
  value,
  tone,
}: {
  title: string;
  value: string;
  tone: string;
}) {
  return (
    <Card className={tone}>
      <CardContent className="flex flex-col gap-2 p-5">
        <span className="font-semibold text-xs">{title}</span>
        <span className="font-semibold text-2xl tabular-nums">{value}</span>
      </CardContent>
    </Card>
  );
}
