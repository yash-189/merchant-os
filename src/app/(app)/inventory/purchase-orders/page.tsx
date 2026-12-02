import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { inventoryQueries, PurchaseOrdersScreen } from "@/features/inventory";
import { serverHttp } from "@/lib/http/server";
import { getQueryClient } from "@/lib/query";

export const metadata: Metadata = { title: "Purchase Orders" };

export default async function PurchaseOrdersPage() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    inventoryQueries.purchaseOrders(serverHttp, { page: 1 }),
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PurchaseOrdersScreen />
    </HydrationBoundary>
  );
}
