"use client";

import { Pause, Pencil, Play, Trash2 } from "lucide-react";
import { useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { formatMoney, moneyLabel } from "@/shared/utils/formatMoney";
import { ConfirmDialog } from "@/ui/components/feedback/ConfirmDialog";
import { type DataColumn, DataTable } from "@/ui/components/table/DataTable";
import { DataToolbar } from "@/ui/components/table/DataToolbar";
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
  useCampaigns,
  useCreateCampaign,
  useDeleteCampaign,
  useUpdateCampaign,
} from "../hooks/useGrowth";
import type { Campaign, CampaignStatus } from "../types";

const CAMPAIGN_STATUS: Record<
  CampaignStatus,
  { label: string; tone: DotTone }
> = {
  active: { label: "Active", tone: "green" },
  scheduled: { label: "Scheduled", tone: "blue" },
  paused: { label: "Paused", tone: "amber" },
  completed: { label: "Completed", tone: "muted" },
};

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "scheduled", label: "Scheduled" },
  { value: "paused", label: "Paused" },
  { value: "completed", label: "Completed" },
];

const CAMPAIGN_FILTER_ITEMS = [
  { value: "all", label: "All statuses" },
  ...STATUS_OPTIONS,
];

const CHANNELS = [
  { value: "Meta Ads", label: "Meta Ads" },
  { value: "Google Search", label: "Google Search" },
  { value: "Email", label: "Email" },
  { value: "Affiliate", label: "Affiliate" },
];

export function CampaignsScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Campaign | null>(null);
  const [deleting, setDeleting] = useState<Campaign | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const updateCampaign = useUpdateCampaign();
  const deleteCampaign = useDeleteCampaign();

  const { data, isPending, isError, refetch } = useCampaigns({
    page,
    search: debouncedSearch.trim() || undefined,
    status: statusFilter,
  });

  const columns: DataColumn<Campaign>[] = [
    { id: "name", header: "Campaign", cell: (campaign) => campaign.name },
    { id: "channel", header: "Channel", cell: (campaign) => campaign.channel },
    {
      id: "spendCents",
      header: "Spend",
      align: "right",
      cell: (campaign) => formatMoney(campaign.spendCents),
    },
    {
      id: "revenueCents",
      header: "Revenue",
      align: "right",
      cell: (campaign) => formatMoney(campaign.revenueCents),
    },
    {
      id: "roas",
      header: "ROAS",
      align: "right",
      hiddenOnMobile: "sm",
      cell: (campaign) =>
        campaign.spendCents > 0
          ? `${(campaign.revenueCents / campaign.spendCents).toFixed(1)}x`
          : "0.0x",
    },
    {
      id: "status",
      header: "Status",
      cell: (campaign) => {
        const status = CAMPAIGN_STATUS[campaign.status];
        return <DotStatus label={status.label} tone={status.tone} />;
      },
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      ignoreRowClick: true,
      cell: (campaign) => {
        const nextStatus: CampaignStatus =
          campaign.status === "active" ? "paused" : "active";

        return (
          <div className="flex justify-end gap-1">
            {campaign.status !== "completed" && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={updateCampaign.isPending}
                aria-label={
                  campaign.status === "active"
                    ? `Pause ${campaign.name}`
                    : `Resume ${campaign.name}`
                }
                onClick={() =>
                  updateCampaign.mutate({
                    id: campaign.id,
                    values: { status: nextStatus },
                  })
                }
              >
                {campaign.status === "active" ? (
                  <Pause className="size-3.5" />
                ) : (
                  <Play className="size-3.5" />
                )}
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Edit ${campaign.name}`}
              onClick={() => setEditing(campaign)}
              className="text-muted-foreground hover:text-foreground"
            >
              <Pencil className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Delete ${campaign.name}`}
              onClick={() => setDeleting(campaign)}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-semibold text-sm tracking-tight">Campaigns</h1>

      <div className="flex flex-col gap-3">
        <DataToolbar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search campaigns..."
          onAdd={() => setCreateOpen(true)}
          addLabel="New campaign"
          filterSlot={
            <StatusFilterSelect
              items={CAMPAIGN_FILTER_ITEMS}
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
          getRowKey={(campaign) => campaign.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load campaigns"
          emptyTitle="No campaigns match your filters"
          onRowClick={setEditing}
          pagination={
            data
              ? {
                  page: data.page,
                  totalPages: data.totalPages,
                  totalCount: data.totalCount,
                  itemLabel: { one: "campaign", other: "campaigns" },
                  onPageChange: setPage,
                }
              : undefined
          }
        />
      </div>

      <CampaignDialog
        open={createOpen}
        onOpenChange={(open) => !open && setCreateOpen(false)}
      />
      {editing && (
        <CampaignDialog
          key={editing.id}
          open
          campaign={editing}
          onOpenChange={(open) => !open && setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? ""}?`}
        description="Removes this campaign from attribution tracking."
        isPending={deleteCampaign.isPending}
        onConfirm={() => {
          if (!deleting) return;
          deleteCampaign.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
          });
        }}
      />
    </div>
  );
}

function CampaignDialog({
  open,
  campaign,
  onOpenChange,
}: {
  open: boolean;
  campaign?: Campaign;
  onOpenChange: (open: boolean) => void;
}) {
  const create = useCreateCampaign();
  const update = useUpdateCampaign();
  const isPending = create.isPending || update.isPending;

  const [name, setName] = useState(campaign?.name ?? "");
  const [channel, setChannel] = useState(campaign?.channel ?? "Meta Ads");
  const [spendRupees, setSpendRupees] = useState(
    String(campaign ? campaign.spendCents / 100 : 15000),
  );
  const [revenueRupees, setRevenueRupees] = useState(
    String(campaign ? campaign.revenueCents / 100 : 0),
  );
  const [status, setStatus] = useState<CampaignStatus>(
    campaign?.status ?? "active",
  );

  const submitLabel = campaign ? "Save changes" : "Launch campaign";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {campaign ? `Edit ${campaign.name}` : "New campaign"}
          </DialogTitle>
          <DialogDescription>
            {campaign
              ? "Update campaign budget, attributed revenue, or status."
              : "Launch a new acquisition or retention campaign."}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const spendCents = Math.round((Number(spendRupees) || 1000) * 100);
            if (campaign) {
              update.mutate(
                {
                  id: campaign.id,
                  values: {
                    name,
                    channel,
                    spendCents,
                    revenueCents: Math.round(
                      (Number(revenueRupees) || 0) * 100,
                    ),
                    status,
                  },
                },
                { onSuccess: () => onOpenChange(false) },
              );
              return;
            }
            create.mutate(
              { name, channel, spendCents },
              {
                onSuccess: () => {
                  setName("");
                  onOpenChange(false);
                },
              },
            );
          }}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="cmp-name">Campaign name</Label>
            <Input
              id="cmp-name"
              placeholder="Spring Denim Drop"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="cmp-channel">Channel</Label>
              <Select
                items={CHANNELS}
                value={channel}
                onValueChange={(val) => val && setChannel(val)}
              >
                <SelectTrigger id="cmp-channel" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CHANNELS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="cmp-spend">{moneyLabel("Budget")}</Label>
              <Input
                id="cmp-spend"
                type="number"
                min="100"
                value={spendRupees}
                onChange={(e) => setSpendRupees(e.target.value)}
              />
            </div>
          </div>
          {campaign && (
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="cmp-rev">{moneyLabel("Attributed rev")}</Label>
                <Input
                  id="cmp-rev"
                  type="number"
                  min="0"
                  value={revenueRupees}
                  onChange={(e) => setRevenueRupees(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="cmp-status">Status</Label>
                <Select
                  items={STATUS_OPTIONS}
                  value={status}
                  onValueChange={(val) =>
                    val && setStatus(val as CampaignStatus)
                  }
                >
                  <SelectTrigger id="cmp-status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
