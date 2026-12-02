import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { ProductsScreen, productQueries } from "@/features/products";
import { serverHttp } from "@/lib/http/server";
import { getQueryClient } from "@/lib/query";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(productQueries.list(serverHttp, { page: 1 }));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProductsScreen />
    </HydrationBoundary>
  );
}
