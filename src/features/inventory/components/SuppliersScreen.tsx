"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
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
  useCreateSupplier,
  useDeleteSupplier,
  useSuppliers,
  useUpdateSupplier,
} from "../hooks/useInventory";
import type { Supplier, SupplierStatus } from "../types";

const SUPPLIER_STATUS: Record<
  SupplierStatus,
  { label: string; tone: DotTone }
> = {
  preferred: { label: "Preferred", tone: "green" },
  active: { label: "Active", tone: "blue" },
  review: { label: "Under Review", tone: "amber" },
};

const SUPPLIER_STATUS_OPTIONS = [
  { value: "preferred", label: "Preferred" },
  { value: "active", label: "Active" },
  { value: "review", label: "Under Review" },
];

const SUPPLIER_FILTER_ITEMS = [
  { value: "all", label: "All statuses" },
  ...SUPPLIER_STATUS_OPTIONS,
];

export function SuppliersScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [deleting, setDeleting] = useState<Supplier | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const deleteSupplier = useDeleteSupplier();

  const { data, isPending, isError, refetch } = useSuppliers({
    page,
    search: debouncedSearch.trim() || undefined,
    status: statusFilter,
  });

  const columns: DataColumn<Supplier>[] = [
    {
      id: "code",
      header: "Code",
      cellClassName: "font-mono text-muted-foreground",
      cell: (supplier) => supplier.code,
    },
    {
      id: "name",
      header: "Supplier",
      cell: (supplier) => (
        <div>
          <div>{supplier.name}</div>
          <div className="text-muted-foreground text-xs">
            {supplier.contactEmail}
          </div>
        </div>
      ),
    },
    {
      id: "region",
      header: "Region",
      hiddenOnMobile: "sm",
      cell: (supplier) => supplier.region,
    },
    {
      id: "leadTimeDays",
      header: "Lead Time",
      align: "right",
      cell: (supplier) => `${supplier.leadTimeDays}d`,
    },
    {
      id: "activeSkus",
      header: "SKUs",
      align: "right",
      cell: (supplier) => supplier.activeSkus,
    },
    {
      id: "status",
      header: "Status",
      cell: (supplier) => {
        const status = SUPPLIER_STATUS[supplier.status];
        return <DotStatus label={status.label} tone={status.tone} />;
      },
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headerClassName: "w-20",
      ignoreRowClick: true,
      cell: (supplier) => (
        <div className="flex justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${supplier.name}`}
            onClick={() => setEditing(supplier)}
            className="text-muted-foreground hover:text-foreground"
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove ${supplier.name}`}
            onClick={() => setDeleting(supplier)}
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
      <h1 className="font-semibold text-sm tracking-tight">Suppliers</h1>

      <div className="flex flex-col gap-3">
        <DataToolbar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search suppliers..."
          onAdd={() => setCreateOpen(true)}
          addLabel="Add supplier"
          filterSlot={
            <StatusFilterSelect
              items={SUPPLIER_FILTER_ITEMS}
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
          getRowKey={(supplier) => supplier.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load suppliers"
          emptyTitle="No suppliers match your filters"
          onRowClick={setEditing}
          pagination={
            data
              ? {
                  page: data.page,
                  totalPages: data.totalPages,
                  totalCount: data.totalCount,
                  itemLabel: { one: "supplier", other: "suppliers" },
                  onPageChange: setPage,
                }
              : undefined
          }
        />
      </div>

      <SupplierDialog
        open={createOpen}
        onOpenChange={(open) => !open && setCreateOpen(false)}
      />
      {editing && (
        <SupplierDialog
          key={editing.id}
          open
          supplier={editing}
          onOpenChange={(open) => !open && setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Remove ${deleting?.name ?? ""}?`}
        description="Removes this supplier from your vendor directory."
        isPending={deleteSupplier.isPending}
        onConfirm={() => {
          if (!deleting) return;
          deleteSupplier.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
          });
        }}
      />
    </div>
  );
}

function SupplierDialog({
  open,
  supplier,
  onOpenChange,
}: {
  open: boolean;
  supplier?: Supplier;
  onOpenChange: (open: boolean) => void;
}) {
  const create = useCreateSupplier();
  const update = useUpdateSupplier();
  const isPending = create.isPending || update.isPending;

  const [name, setName] = useState(supplier?.name ?? "");
  const [contactEmail, setContactEmail] = useState(
    supplier?.contactEmail ?? "",
  );
  const [region, setRegion] = useState(supplier?.region ?? "India");
  const [leadTimeDays, setLeadTimeDays] = useState(
    String(supplier?.leadTimeDays ?? 7),
  );
  const [status, setStatus] = useState<SupplierStatus>(
    supplier?.status ?? "active",
  );

  const submitLabel = supplier ? "Save changes" : "Add supplier";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {supplier ? `Edit ${supplier.name}` : "Add supplier"}
          </DialogTitle>
          <DialogDescription>
            {supplier
              ? "Update vendor contact details, lead time, or tier."
              : "Register a vendor for MerchantOS purchase orders."}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (supplier) {
              update.mutate(
                {
                  id: supplier.id,
                  values: {
                    name,
                    contactEmail,
                    region,
                    leadTimeDays: Number(leadTimeDays) || 7,
                    status,
                  },
                },
                { onSuccess: () => onOpenChange(false) },
              );
              return;
            }
            create.mutate(
              {
                name,
                contactEmail,
                region,
                leadTimeDays: Number(leadTimeDays) || 7,
              },
              {
                onSuccess: () => {
                  setName("");
                  setContactEmail("");
                  onOpenChange(false);
                },
              },
            );
          }}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="sup-name">Company name</Label>
            <Input
              id="sup-name"
              placeholder="Apex Apparel Co."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="sup-email">Contact email</Label>
            <Input
              id="sup-email"
              type="email"
              placeholder="orders@apexapparel.com"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="sup-region">Region</Label>
              <Input
                id="sup-region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="sup-lead">Lead time (days)</Label>
              <Input
                id="sup-lead"
                type="number"
                min="1"
                value={leadTimeDays}
                onChange={(e) => setLeadTimeDays(e.target.value)}
              />
            </div>
          </div>
          {supplier && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="sup-status">Vendor status</Label>
              <Select
                items={SUPPLIER_STATUS_OPTIONS}
                value={status}
                onValueChange={(val) => val && setStatus(val as SupplierStatus)}
              >
                <SelectTrigger id="sup-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUPPLIER_STATUS_OPTIONS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
