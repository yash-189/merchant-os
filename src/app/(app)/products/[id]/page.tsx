import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { ProductEditorScreen, productQueries } from "@/features/products";
import { serverHttp } from "@/lib/http/server";
import { getQueryClient } from "@/lib/query";

export const metadata: Metadata = { title: "Edit Product" };

export default async function ProductDetailPage({
  params,
}: PageProps<"/products/[id]">) {
  const { id } = await params;
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(productQueries.detail(serverHttp, id));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProductEditorScreen id={id} />
    </HydrationBoundary>
  );
}
