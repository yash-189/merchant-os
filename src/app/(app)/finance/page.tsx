import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { financeQueries, InvoicesScreen } from "@/features/finance";
import { serverHttp } from "@/lib/http/server";
import { getQueryClient } from "@/lib/query";

export const metadata: Metadata = { title: "Invoices" };

export default async function InvoicesPage() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    financeQueries.invoices(serverHttp, { page: 1 }),
  );

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <InvoicesScreen />
    </HydrationBoundary>
  );
}
