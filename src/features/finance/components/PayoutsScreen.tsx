"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { formatDate } from "@/shared/utils/formatDate";
import { formatMoney, moneyLabel } from "@/shared/utils/formatMoney";
import { type DataColumn, DataTable } from "@/ui/components/table/DataTable";
import { DataToolbar } from "@/ui/components/table/DataToolbar";
import { DateCell } from "@/ui/components/table/DateCell";
import { DotStatus, type DotTone } from "@/ui/components/table/DotStatus";
import { StatusFilterSelect } from "@/ui/components/table/StatusFilterSelect";
import { Button } from "@/ui/primitives/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/primitives/dialog";
import { Input } from "@/ui/primitives/input";
import { Label } from "@/ui/primitives/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/primitives/select";
import {
  useCreatePayout,
  usePayouts,
  useUpdatePayoutStatus,
} from "../hooks/useFinance";
import type { Payout, PayoutStatus } from "../types";

const PAYOUT_STATUS: Record<PayoutStatus, { label: string; tone: DotTone }> = {
  settled: { label: "Settled", tone: "green" },
  processing: { label: "Processing", tone: "purple" },
  scheduled: { label: "Scheduled", tone: "blue" },
};

const PAYOUT_FILTER_ITEMS = [
  { value: "all", label: "All statuses" },
  { value: "settled", label: "Settled" },
  { value: "processing", label: "Processing" },
  { value: "scheduled", label: "Scheduled" },
];

const PAYOUT_CHANNELS = [
  { value: "Razorpay", label: "Razorpay" },
  { value: "UPI / Cashfree", label: "UPI / Cashfree" },
  { value: "NEFT / RTGS", label: "NEFT / RTGS" },
];

export function PayoutsScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [inspecting, setInspecting] = useState<Payout | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const updateStatus = useUpdatePayoutStatus();

  const { data, isPending, isError, refetch } = usePayouts({
    page,
    search: debouncedSearch.trim() || undefined,
    status: statusFilter,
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
      ignoreRowClick: true,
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
          onAdd={() => setCreateOpen(true)}
          addLabel="Initiate payout"
          filterSlot={
            <StatusFilterSelect
              items={PAYOUT_FILTER_ITEMS}
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
            />
          }
        />

        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          getRowKey={(payout) => payout.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load payouts"
          emptyTitle="No payout batches match your filters"
          onRowClick={setInspecting}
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

      <InitiatePayoutDialog open={createOpen} onOpenChange={setCreateOpen} />
      {inspecting && (
        <Dialog open onOpenChange={(open) => !open && setInspecting(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Settlement · {inspecting.batchNumber}</DialogTitle>
              <DialogDescription>
                {inspecting.channel} → {inspecting.destination}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 rounded-md border border-border bg-surface-card p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gross Collected</span>
                <span className="tabular-nums">
                  {formatMoney(inspecting.grossCents)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gateway Fees</span>
                <span className="text-muted-foreground tabular-nums">
                  -{formatMoney(inspecting.feesCents)}
                </span>
              </div>
              <div className="flex justify-between border-border border-t pt-2 font-semibold">
                <span>Net Settlement</span>
                <span className="tabular-nums">
                  {formatMoney(inspecting.netCents)}
                </span>
              </div>
              <div className="flex justify-between pt-1 text-muted-foreground">
                <span>Settlement Date</span>
                <span>{formatDate(inspecting.settledAt)}</span>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setInspecting(null)}
              >
                Close
              </Button>
              {inspecting.status !== "settled" && (
                <Button
                  type="button"
                  disabled={updateStatus.isPending}
                  onClick={() =>
                    updateStatus.mutate(
                      { id: inspecting.id, status: "settled" },
                      { onSuccess: () => setInspecting(null) },
                    )
                  }
                >
                  Mark settled
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function InitiatePayoutDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const createPayout = useCreatePayout();
  const [channel, setChannel] = useState("Razorpay");
  const [destination, setDestination] = useState("HDFC Corporate ••4821");
  const [grossRupees, setGrossRupees] = useState("150000");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Initiate payout batch</DialogTitle>
          <DialogDescription>
            Transfer settled merchant balance to your linked bank account.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            createPayout.mutate(
              {
                channel,
                destination,
                grossCents: Math.round((Number(grossRupees) || 25000) * 100),
              },
              { onSuccess: () => onOpenChange(false) },
            );
          }}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="pay-channel">Payment rail</Label>
            <Select
              items={PAYOUT_CHANNELS}
              value={channel}
              onValueChange={(val) => val && setChannel(val)}
            >
              <SelectTrigger id="pay-channel" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAYOUT_CHANNELS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="pay-dest">Destination bank</Label>
              <Input
                id="pay-dest"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="pay-gross">{moneyLabel("Gross amount")}</Label>
              <Input
                id="pay-gross"
                type="number"
                min="100"
                value={grossRupees}
                onChange={(e) => setGrossRupees(e.target.value)}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createPayout.isPending}>
              {createPayout.isPending ? "Initiating..." : "Initiate batch"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
