import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { inventoryQueries, StockScreen } from "@/features/inventory";
import { serverHttp } from "@/lib/http/server";
import { getQueryClient } from "@/lib/query";

export const metadata: Metadata = { title: "Stock & Warehouses" };

export default async function InventoryStockPage() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    inventoryQueries.stock(serverHttp, { page: 1 }),
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <StockScreen />
    </HydrationBoundary>
  );
}
