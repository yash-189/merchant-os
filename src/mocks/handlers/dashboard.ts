import { http } from "msw";
import { formatCount, formatCurrencyAmount } from "@/shared/utils/formatMoney";
import { currentUser } from "../auth";
import {
  ANALYTICS_FUNNEL,
  ANALYTICS_TRAFFIC_SOURCES,
  PROJECTIONS_VS_ACTUALS,
  REVENUE_BY_LOCATION,
  REVENUE_SERIES,
  TOTAL_SALES_BREAKDOWN,
} from "../data/dashboard";
import { db } from "../db";
import { fail, ok } from "../respond";

const unauthorized = () => fail(401, "UNAUTHORIZED", "Sign in to continue.");

export function dashboardHandlers(baseUrl: string) {
  return [
    http.get(`${baseUrl}/dashboard/overview`, ({ request }) => {
      if (!currentUser(request)) return unauthorized();

      const topProducts = [...db.products]
        .sort((a, b) => b.soldQuantity - a.soldQuantity)
        .slice(0, 5)
        .map((product) => ({
          id: product.id,
          name: product.name,
          priceCents: product.priceCents,
          quantity: product.soldQuantity,
          amountCents: product.priceCents * product.soldQuantity,
        }));

      return ok({
        metrics: [
          {
            id: "customers",
            title: "Customers",
            value: formatCount(3757 + db.customers.length),
            change: "+11.01%",
            trend: "up",
            variant: "primary",
          },
          {
            id: "orders",
            title: "Orders",
            value: formatCount(1187 + db.orders.length),
            change: "-0.03%",
            trend: "down",
            variant: "secondary",
          },
          {
            id: "revenue",
            title: "Revenue",
            value: formatCurrencyAmount(582_110),
            change: "+15.03%",
            trend: "up",
            variant: "secondary",
          },
          {
            id: "growth",
            title: "Growth",
            value: "30.1%",
            change: "+6.08%",
            trend: "up",
            variant: "purple",
          },
        ],
        projections: PROJECTIONS_VS_ACTUALS,
        revenue: {
          currentWeekTotal: 582_110,
          previousWeekTotal: 498_760,
          series: REVENUE_SERIES,
        },
        locations: REVENUE_BY_LOCATION,
        topProducts,
        totalSales: TOTAL_SALES_BREAKDOWN,
      });
    }),

    http.get(`${baseUrl}/analytics/overview`, ({ request }) => {
      if (!currentUser(request)) return unauthorized();

      return ok({
        summary: {
          sessions: 110_650,
          conversionRate: 4.42,
          averageOrderValueCents: 348_500,
          repeatCustomerRate: 34.8,
        },
        trafficSources: ANALYTICS_TRAFFIC_SOURCES,
        funnel: ANALYTICS_FUNNEL,
        revenueSeries: REVENUE_SERIES,
      });
    }),
  ];
}
