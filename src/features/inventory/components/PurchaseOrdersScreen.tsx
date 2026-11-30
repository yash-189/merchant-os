"use client";

import { CheckCircle2, Trash2 } from "lucide-react";
import { useState } from "react";
import { DEFAULT_WAREHOUSE } from "@/shared/constants/commerce";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { formatMoney, moneyLabel } from "@/shared/utils/formatMoney";
import { ConfirmDialog } from "@/ui/components/feedback/ConfirmDialog";
import { type DataColumn, DataTable } from "@/ui/components/table/DataTable";
import { DataToolbar } from "@/ui/components/table/DataToolbar";
import { DateCell } from "@/ui/components/table/DateCell";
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
  useCreatePurchaseOrder,
  useDeletePurchaseOrder,
  usePurchaseOrders,
  useUpdatePurchaseOrderStatus,
} from "../hooks/useInventory";
import type { PurchaseOrder, PurchaseOrderStatus } from "../types";

const PO_STATUS: Record<PurchaseOrderStatus, { label: string; tone: DotTone }> =
  {
    draft: { label: "Draft", tone: "muted" },
    in_transit: { label: "In Transit", tone: "blue" },
    received: { label: "Received", tone: "green" },
    delayed: { label: "Delayed", tone: "amber" },
  };

export function PurchaseOrdersScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [deleting, setDeleting] = useState<PurchaseOrder | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const updateStatus = useUpdatePurchaseOrderStatus();
  const deletePo = useDeletePurchaseOrder();

  const { data, isPending, isError, refetch } = usePurchaseOrders({
    page,
    search: debouncedSearch.trim() || undefined,
  });

  const columns: DataColumn<PurchaseOrder>[] = [
    { id: "poNumber", header: "PO #", cell: (po) => po.poNumber },
    {
      id: "supplierName",
      header: "Supplier",
      cell: (po) => po.supplierName,
    },
    { id: "warehouse", header: "Warehouse", cell: (po) => po.warehouse },
    {
      id: "itemsCount",
      header: "Units",
      align: "right",
      cell: (po) => po.itemsCount,
    },
    {
      id: "expectedDate",
      header: "Expected",
      hiddenOnMobile: "sm",
      cell: (po) => <DateCell value={po.expectedDate} />,
    },
    {
      id: "status",
      header: "Status",
      cell: (po) => {
        const status = PO_STATUS[po.status];
        return <DotStatus label={status.label} tone={status.tone} />;
      },
    },
    {
      id: "totalCents",
      header: "Total",
      align: "right",
      cell: (po) => formatMoney(po.totalCents),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (po) => (
        <div className="flex justify-end gap-1">
          {po.status !== "received" && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={updateStatus.isPending}
              onClick={() =>
                updateStatus.mutate({ id: po.id, status: "received" })
              }
            >
              <CheckCircle2 className="size-3.5" />
              <span>Receive</span>
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${po.poNumber}`}
            onClick={() => setDeleting(po)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-semibold text-sm tracking-tight">Purchase Orders</h1>

      <div className="flex flex-col gap-3">
        <DataToolbar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search PO or supplier..."
          onAdd={() => setCreateOpen(true)}
          addLabel="New purchase order"
        />

        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          getRowKey={(po) => po.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load purchase orders"
          emptyTitle="No purchase orders found"
          pagination={
            data
              ? {
                  page: data.page,
                  totalPages: data.totalPages,
                  totalCount: data.totalCount,
                  itemLabel: {
                    one: "purchase order",
                    other: "purchase orders",
                  },
                  onPageChange: setPage,
                }
              : undefined
          }
        />
      </div>

      <CreatePoDialog open={createOpen} onOpenChange={setCreateOpen} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.poNumber ?? ""}?`}
        description="Removes this purchase order from your supplier ledger."
        isPending={deletePo.isPending}
        onConfirm={() => {
          if (!deleting) return;
          deletePo.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
          });
        }}
      />
    </div>
  );
}

function CreatePoDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const createPo = useCreatePurchaseOrder();
  const [supplierName, setSupplierName] = useState("Northstar Textiles Ltd.");
  const [warehouse, setWarehouse] = useState<string>(DEFAULT_WAREHOUSE);
  const [itemsCount, setItemsCount] = useState("80");
  const [totalDollars, setTotalDollars] = useState("85000");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New purchase order</DialogTitle>
          <DialogDescription>
            Issue a restock purchase order to a supplier.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            createPo.mutate(
              {
                supplierName,
                warehouse,
                itemsCount: Number(itemsCount) || 10,
                totalCents: Math.round((Number(totalDollars) || 100) * 100),
              },
              { onSuccess: () => onOpenChange(false) },
            );
          }}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="po-supplier">Supplier</Label>
            <Input
              id="po-supplier"
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="po-warehouse">Destination warehouse</Label>
            <Input
              id="po-warehouse"
              value={warehouse}
              onChange={(e) => setWarehouse(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="po-units">Units</Label>
              <Input
                id="po-units"
                type="number"
                min="1"
                value={itemsCount}
                onChange={(e) => setItemsCount(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="po-total">{moneyLabel("Total")}</Label>
              <Input
                id="po-total"
                type="number"
                min="1"
                value={totalDollars}
                onChange={(e) => setTotalDollars(e.target.value)}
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
            <Button type="submit" disabled={createPo.isPending}>
              {createPo.isPending ? "Creating..." : "Create PO"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
