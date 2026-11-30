"use client";

import { Pause, Play, Trash2 } from "lucide-react";
import { useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { formatMoney, moneyLabel } from "@/shared/utils/formatMoney";
import { ConfirmDialog } from "@/ui/components/feedback/ConfirmDialog";
import { type DataColumn, DataTable } from "@/ui/components/table/DataTable";
import { DataToolbar } from "@/ui/components/table/DataToolbar";
import { DotStatus, type DotTone } from "@/ui/components/table/DotStatus";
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
  useUpdateCampaignStatus,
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

const CHANNELS = [
  { value: "Meta Ads", label: "Meta Ads" },
  { value: "Google Search", label: "Google Search" },
  { value: "Email", label: "Email" },
  { value: "Affiliate", label: "Affiliate" },
];

export function CampaignsScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [deleting, setDeleting] = useState<Campaign | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const updateStatus = useUpdateCampaignStatus();
  const deleteCampaign = useDeleteCampaign();

  const { data, isPending, isError, refetch } = useCampaigns({
    page,
    search: debouncedSearch.trim() || undefined,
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
                disabled={updateStatus.isPending}
                aria-label={
                  campaign.status === "active"
                    ? `Pause ${campaign.name}`
                    : `Resume ${campaign.name}`
                }
                onClick={() =>
                  updateStatus.mutate({ id: campaign.id, status: nextStatus })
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
              aria-label={`Delete ${campaign.name}`}
              onClick={() => setDeleting(campaign)}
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
        />

        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          getRowKey={(campaign) => campaign.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load campaigns"
          emptyTitle="No campaigns found"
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

      <CreateCampaignDialog open={createOpen} onOpenChange={setCreateOpen} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? ""}?`}
        description="Removes this campaign from your growth analytics."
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

function CreateCampaignDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const create = useCreateCampaign();
  const [name, setName] = useState("");
  const [channel, setChannel] = useState("Meta Ads");
  const [spendDollars, setSpendDollars] = useState("1500");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New campaign</DialogTitle>
          <DialogDescription>
            Launch a new acquisition or retention campaign.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            create.mutate(
              {
                name,
                channel,
                spendCents: Math.round((Number(spendDollars) || 100) * 100),
              },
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
                min="50"
                value={spendDollars}
                onChange={(e) => setSpendDollars(e.target.value)}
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
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Launching..." : "Launch campaign"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
