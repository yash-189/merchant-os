import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { DiscountsScreen, growthQueries } from "@/features/growth";
import { serverHttp } from "@/lib/http/server";
import { getQueryClient } from "@/lib/query";

export const metadata: Metadata = { title: "Discounts" };

export default async function DiscountsPage() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    growthQueries.discounts(serverHttp, { page: 1 }),
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DiscountsScreen />
    </HydrationBoundary>
  );
}
