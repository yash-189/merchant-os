import { Card, CardContent } from "@/ui/primitives/card";
import type { LocationRevenue } from "../types";

interface RevenueByLocationChartProps {
  locations: LocationRevenue[];
}

// Simplified stylized continent silhouettes matching ByeWind's compact map card without external CDN fetches.
const CONTINENT_PATHS = [
  // North America
  "M85,82 L175,68 L278,88 L262,140 L215,152 L172,188 L142,165 L105,135 Z",
  // South America
  "M222,202 L292,218 L314,272 L278,348 L244,342 L228,266 Z",
  // Europe
  "M448,74 L556,64 L575,112 L528,132 L462,126 Z",
  // Africa
  "M454,148 L560,145 L605,212 L566,304 L512,306 L484,234 L446,192 Z",
  // Asia
  "M582,66 L788,74 L848,136 L798,194 L735,232 L646,194 L592,156 Z",
  // Australia
  "M758,274 L858,272 L874,332 L788,338 Z",
];

export function RevenueByLocationChart({
  locations,
}: RevenueByLocationChartProps) {
  const maxAmount = Math.max(...locations.map((loc) => loc.amount), 1);

  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-4 p-5 sm:p-6">
        <h2 className="font-semibold text-sm">Revenue by Location</h2>

        <div className="h-24 w-full overflow-hidden rounded-lg">
          <svg
            viewBox="0 0 960 400"
            className="h-full w-full"
            role="img"
            aria-label="World revenue distribution map"
          >
            <title>World revenue distribution map</title>
            {CONTINENT_PATHS.map((d) => (
              <path
                key={d}
                d={d}
                fill="var(--byewind-cyan)"
                fillOpacity={0.35}
                stroke="var(--border)"
                strokeWidth={2}
              />
            ))}
            {locations.map((loc) => (
              <g key={loc.name}>
                <circle
                  cx={loc.x}
                  cy={loc.y}
                  r={14}
                  fill="var(--foreground)"
                  fillOpacity={0.18}
                />
                <circle cx={loc.x} cy={loc.y} r={7} fill="var(--foreground)" />
              </g>
            ))}
          </svg>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-3">
          {locations.map((location) => {
            const widthPercent = Math.round(
              (location.amount / maxAmount) * 100,
            );
            return (
              <div key={location.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span>{location.name}</span>
                  <span className="font-semibold tabular-nums">
                    {location.valueLabel}
                  </span>
                </div>
                <div className="relative h-0.5 w-full overflow-hidden rounded-full bg-byewind-cyan/25">
                  <div
                    className="h-full rounded-full bg-byewind-cyan"
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
