import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { inventoryQueries, SuppliersScreen } from "@/features/inventory";
import { serverHttp } from "@/lib/http/server";
import { getQueryClient } from "@/lib/query";

export const metadata: Metadata = { title: "Suppliers" };

export default async function SuppliersPage() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    inventoryQueries.suppliers(serverHttp, { page: 1 }),
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <SuppliersScreen />
    </HydrationBoundary>
  );
}
