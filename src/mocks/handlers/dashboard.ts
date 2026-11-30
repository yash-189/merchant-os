import { http } from "msw";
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
            value: (3757 + db.customers.length).toLocaleString("en-US"),
            change: "+11.01%",
            trend: "up",
            variant: "primary",
          },
          {
            id: "orders",
            title: "Orders",
            value: (1187 + db.orders.length).toLocaleString("en-US"),
            change: "-0.03%",
            trend: "down",
            variant: "secondary",
          },
          {
            id: "revenue",
            title: "Revenue",
            value: "$695",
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
          currentWeekTotal: 58_211,
          previousWeekTotal: 68_768,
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
          averageOrderValueCents: 11_480,
          repeatCustomerRate: 34.8,
        },
        trafficSources: ANALYTICS_TRAFFIC_SOURCES,
        funnel: ANALYTICS_FUNNEL,
        revenueSeries: REVENUE_SERIES,
      });
    }),
  ];
}
