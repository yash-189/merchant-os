import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { DashboardScreen, dashboardQueries } from "@/features/dashboard";
import { serverHttp } from "@/lib/http/server";
import { getQueryClient } from "@/lib/query";

export const metadata: Metadata = { title: "eCommerce Dashboard" };

export default async function DashboardPage() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(dashboardQueries.overview(serverHttp));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DashboardScreen />
    </HydrationBoundary>
  );
}
