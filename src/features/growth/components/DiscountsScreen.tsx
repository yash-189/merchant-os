"use client";

import { Pencil, Power, Trash2 } from "lucide-react";
import { useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { ConfirmDialog } from "@/ui/components/feedback/ConfirmDialog";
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
  useCreateDiscount,
  useDeleteDiscount,
  useDiscounts,
  useToggleDiscount,
  useUpdateDiscount,
} from "../hooks/useGrowth";
import type { Discount, DiscountStatus } from "../types";

const DISCOUNT_STATUS: Record<
  DiscountStatus,
  { label: string; tone: DotTone }
> = {
  active: { label: "Active", tone: "green" },
  scheduled: { label: "Scheduled", tone: "blue" },
  expired: { label: "Disabled", tone: "muted" },
};

const DISCOUNT_FILTER_ITEMS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "scheduled", label: "Scheduled" },
  { value: "expired", label: "Disabled" },
];

export function DiscountsScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Discount | null>(null);
  const [deleting, setDeleting] = useState<Discount | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const toggle = useToggleDiscount();
  const deleteDiscount = useDeleteDiscount();

  const { data, isPending, isError, refetch } = useDiscounts({
    page,
    search: debouncedSearch.trim() || undefined,
    status: statusFilter,
  });

  const columns: DataColumn<Discount>[] = [
    {
      id: "code",
      header: "Code",
      cell: (discount) => (
        <div>
          <div className="font-mono">{discount.code}</div>
          <div className="text-muted-foreground text-xs">
            {discount.description}
          </div>
        </div>
      ),
    },
    {
      id: "discountLabel",
      header: "Offer",
      cell: (discount) => discount.discountLabel,
    },
    {
      id: "usage",
      header: "Usage",
      align: "right",
      hiddenOnMobile: "md",
      cell: (discount) => `${discount.usedCount} / ${discount.usageLimit}`,
    },
    {
      id: "expiresAt",
      header: "Expires",
      hiddenOnMobile: "sm",
      cell: (discount) => <DateCell value={discount.expiresAt} />,
    },
    {
      id: "status",
      header: "Status",
      cell: (discount) => {
        const status = DISCOUNT_STATUS[discount.status];
        return <DotStatus label={status.label} tone={status.tone} />;
      },
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      ignoreRowClick: true,
      cell: (discount) => (
        <div className="flex justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={toggle.isPending}
            onClick={() => toggle.mutate(discount.id)}
          >
            <Power className="size-3.5" />
            <span>{discount.status === "active" ? "Disable" : "Enable"}</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${discount.code}`}
            onClick={() => setEditing(discount)}
            className="text-muted-foreground hover:text-foreground"
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${discount.code}`}
            onClick={() => setDeleting(discount)}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-semibold text-sm tracking-tight">
        Discounts & Coupons
      </h1>

      <div className="flex flex-col gap-3">
        <DataToolbar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search coupon code..."
          onAdd={() => setCreateOpen(true)}
          addLabel="New coupon"
          filterSlot={
            <StatusFilterSelect
              items={DISCOUNT_FILTER_ITEMS}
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
          getRowKey={(discount) => discount.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load discounts"
          emptyTitle="No discount codes match your filters"
          onRowClick={setEditing}
          pagination={
            data
              ? {
                  page: data.page,
                  totalPages: data.totalPages,
                  totalCount: data.totalCount,
                  itemLabel: { one: "discount", other: "discounts" },
                  onPageChange: setPage,
                }
              : undefined
          }
        />
      </div>

      <DiscountDialog
        open={createOpen}
        onOpenChange={(open) => !open && setCreateOpen(false)}
      />
      {editing && (
        <DiscountDialog
          key={editing.id}
          open
          discount={editing}
          onOpenChange={(open) => !open && setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.code ?? ""}?`}
        description="Removes this promo code permanently."
        isPending={deleteDiscount.isPending}
        onConfirm={() => {
          if (!deleting) return;
          deleteDiscount.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
          });
        }}
      />
    </div>
  );
}

function DiscountDialog({
  open,
  discount,
  onOpenChange,
}: {
  open: boolean;
  discount?: Discount;
  onOpenChange: (open: boolean) => void;
}) {
  const create = useCreateDiscount();
  const update = useUpdateDiscount();
  const isPending = create.isPending || update.isPending;

  const [code, setCode] = useState(discount?.code ?? "");
  const [description, setDescription] = useState(
    discount?.description ?? "Storewide promo",
  );
  const [discountLabel, setDiscountLabel] = useState(
    discount?.discountLabel ?? "20% OFF",
  );
  const [usageLimit, setUsageLimit] = useState(
    String(discount?.usageLimit ?? 300),
  );

  const submitLabel = discount ? "Save changes" : "Create coupon";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {discount ? `Edit ${discount.code}` : "New discount coupon"}
          </DialogTitle>
          <DialogDescription>
            {discount
              ? "Modify promo code offer rules or usage caps."
              : "Create a promotional code for storefront checkout."}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (discount) {
              update.mutate(
                {
                  id: discount.id,
                  values: {
                    code,
                    description,
                    discountLabel,
                    usageLimit: Number(usageLimit) || 100,
                  },
                },
                { onSuccess: () => onOpenChange(false) },
              );
              return;
            }
            create.mutate(
              {
                code,
                description,
                discountLabel,
                usageLimit: Number(usageLimit) || 100,
              },
              {
                onSuccess: () => {
                  setCode("");
                  onOpenChange(false);
                },
              },
            );
          }}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="dsc-code">Coupon code</Label>
            <Input
              id="dsc-code"
              placeholder="SUMMER20"
              className="font-mono"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="dsc-desc">Description</Label>
            <Input
              id="dsc-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="dsc-offer">Offer label</Label>
              <Input
                id="dsc-offer"
                value={discountLabel}
                onChange={(e) => setDiscountLabel(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="dsc-limit">Usage limit</Label>
              <Input
                id="dsc-limit"
                type="number"
                min="1"
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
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
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
