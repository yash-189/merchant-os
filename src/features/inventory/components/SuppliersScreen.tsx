"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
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
  useCreateSupplier,
  useDeleteSupplier,
  useSuppliers,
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

export function SuppliersScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [deleting, setDeleting] = useState<Supplier | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const deleteSupplier = useDeleteSupplier();

  const { data, isPending, isError, refetch } = useSuppliers({
    page,
    search: debouncedSearch.trim() || undefined,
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
      headerClassName: "w-12",
      cellClassName: "text-right",
      cell: (supplier) => (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Remove ${supplier.name}`}
          onClick={() => setDeleting(supplier)}
        >
          <Trash2 className="size-3.5" />
        </Button>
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
        />

        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          getRowKey={(supplier) => supplier.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load suppliers"
          emptyTitle="No suppliers found"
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

      <CreateSupplierDialog open={createOpen} onOpenChange={setCreateOpen} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Remove ${deleting?.name ?? ""}?`}
        description="Removes this vendor from your approved suppliers."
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

function CreateSupplierDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const create = useCreateSupplier();
  const [name, setName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [region, setRegion] = useState("United States");
  const [leadTimeDays, setLeadTimeDays] = useState("7");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add supplier</DialogTitle>
          <DialogDescription>
            Register a vendor for MerchantOS purchase orders.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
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
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Adding..." : "Add supplier"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
