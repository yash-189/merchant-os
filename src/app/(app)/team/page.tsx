import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { governanceQueries, TeamScreen } from "@/features/governance";
import { serverHttp } from "@/lib/http/server";
import { getQueryClient } from "@/lib/query";

export const metadata: Metadata = { title: "Team & Roles" };

export default async function TeamPage() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    governanceQueries.team(serverHttp, { page: 1 }),
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <TeamScreen />
    </HydrationBoundary>
  );
}
