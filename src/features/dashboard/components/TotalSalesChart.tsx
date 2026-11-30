"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatCurrencyAmount } from "@/shared/utils/formatMoney";
import { Card, CardContent } from "@/ui/primitives/card";
import { SALES_CHANNEL_COLORS } from "../constants";
import type { SalesChannel } from "../types";

interface TotalSalesChartProps {
  channels: SalesChannel[];
}

export function TotalSalesChart({ channels }: TotalSalesChartProps) {
  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-4 p-5 sm:p-6">
        <h2 className="font-semibold text-sm">Total Sales</h2>

        <div className="flex items-center justify-center">
          <div className="size-32">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={channels}
                  dataKey="amount"
                  nameKey="name"
                  innerRadius={36}
                  outerRadius={54}
                  paddingAngle={4}
                  cornerRadius={4}
                  stroke="none"
                >
                  {channels.map((channel) => (
                    <Cell
                      key={channel.name}
                      fill={SALES_CHANNEL_COLORS[channel.colorToken]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrencyAmount(Number(value))}
                  contentStyle={{
                    backgroundColor: "var(--popover)",
                    borderColor: "var(--border)",
                    borderRadius: "0.75rem",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-2.5">
          {channels.map((channel) => (
            <div
              key={channel.name}
              className="flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2">
                <span
                  className="size-2 rounded-full"
                  style={{
                    backgroundColor: SALES_CHANNEL_COLORS[channel.colorToken],
                  }}
                />
                <span>{channel.name}</span>
              </div>
              <span className="font-semibold tabular-nums">
                {formatCurrencyAmount(channel.amount)}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
