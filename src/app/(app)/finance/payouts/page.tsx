import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { financeQueries, PayoutsScreen } from "@/features/finance";
import { serverHttp } from "@/lib/http/server";
import { getQueryClient } from "@/lib/query";

export const metadata: Metadata = { title: "Payouts" };

export default async function PayoutsPage() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    financeQueries.payouts(serverHttp, { page: 1 }),
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PayoutsScreen />
    </HydrationBoundary>
  );
}
