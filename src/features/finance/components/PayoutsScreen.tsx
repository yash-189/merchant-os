"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { formatMoney } from "@/shared/utils/formatMoney";
import { type DataColumn, DataTable } from "@/ui/components/table/DataTable";
import { DataToolbar } from "@/ui/components/table/DataToolbar";
import { DateCell } from "@/ui/components/table/DateCell";
import { DotStatus, type DotTone } from "@/ui/components/table/DotStatus";
import { Button } from "@/ui/primitives/button";
import { usePayouts, useUpdatePayoutStatus } from "../hooks/useFinance";
import type { Payout, PayoutStatus } from "../types";

const PAYOUT_STATUS: Record<PayoutStatus, { label: string; tone: DotTone }> = {
  settled: { label: "Settled", tone: "green" },
  processing: { label: "Processing", tone: "purple" },
  scheduled: { label: "Scheduled", tone: "blue" },
};

export function PayoutsScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250);
  const updateStatus = useUpdatePayoutStatus();

  const { data, isPending, isError, refetch } = usePayouts({
    page,
    search: debouncedSearch.trim() || undefined,
  });

  const columns: DataColumn<Payout>[] = [
    {
      id: "batchNumber",
      header: "Batch",
      cellClassName: "font-mono",
      cell: (payout) => payout.batchNumber,
    },
    { id: "channel", header: "Channel", cell: (payout) => payout.channel },
    {
      id: "destination",
      header: "Destination",
      hiddenOnMobile: "md",
      cellClassName: "text-muted-foreground",
      cell: (payout) => payout.destination,
    },
    {
      id: "settledAt",
      header: "Date",
      hiddenOnMobile: "sm",
      cell: (payout) => <DateCell value={payout.settledAt} />,
    },
    {
      id: "status",
      header: "Status",
      cell: (payout) => {
        const status = PAYOUT_STATUS[payout.status];
        return <DotStatus label={status.label} tone={status.tone} />;
      },
    },
    {
      id: "netCents",
      header: "Net Payout",
      align: "right",
      cell: (payout) => formatMoney(payout.netCents),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (payout) =>
        payout.status !== "settled" && (
          <div className="flex justify-end">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={updateStatus.isPending}
              onClick={() =>
                updateStatus.mutate({ id: payout.id, status: "settled" })
              }
            >
              <CheckCircle2 className="size-3.5" />
              <span>Settle</span>
            </Button>
          </div>
        ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-semibold text-sm tracking-tight">
        Payouts & Settlements
      </h1>

      <div className="flex flex-col gap-3">
        <DataToolbar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search batch or bank..."
        />

        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          getRowKey={(payout) => payout.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load payouts"
          emptyTitle="No payout batches found"
          pagination={
            data
              ? {
                  page: data.page,
                  totalPages: data.totalPages,
                  totalCount: data.totalCount,
                  itemLabel: { one: "payout", other: "payouts" },
                  onPageChange: setPage,
                }
              : undefined
          }
        />
      </div>
    </div>
  );
}
