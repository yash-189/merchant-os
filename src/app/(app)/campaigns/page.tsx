import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { CampaignsScreen, growthQueries } from "@/features/growth";
import { serverHttp } from "@/lib/http/server";
import { getQueryClient } from "@/lib/query";

export const metadata: Metadata = { title: "Campaigns" };

export default async function CampaignsPage() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    growthQueries.campaigns(serverHttp, { page: 1 }),
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CampaignsScreen />
    </HydrationBoundary>
  );
}
