"use client";

import { PackagePlus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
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
  useDeleteStockItem,
  useRestockItem,
  useUpdateStockItem,
  useWarehouseStock,
} from "../hooks/useInventory";
import type { StockStatus, WarehouseStock } from "../types";

const STOCK_STATUS: Record<StockStatus, { label: string; tone: DotTone }> = {
  healthy: { label: "Healthy", tone: "green" },
  low_stock: { label: "Low Stock", tone: "amber" },
  out_of_stock: { label: "Out of Stock", tone: "muted" },
};

export function StockScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<WarehouseStock | null>(null);
  const [deleting, setDeleting] = useState<WarehouseStock | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const restock = useRestockItem();
  const deleteStock = useDeleteStockItem();

  const { data, isPending, isError, refetch } = useWarehouseStock({
    page,
    search: debouncedSearch.trim() || undefined,
  });

  const columns: DataColumn<WarehouseStock>[] = [
    {
      id: "sku",
      header: "SKU",
      cellClassName: "font-mono text-muted-foreground",
      cell: (item) => item.sku,
    },
    { id: "productName", header: "Product", cell: (item) => item.productName },
    { id: "warehouse", header: "Warehouse", cell: (item) => item.warehouse },
    {
      id: "onHand",
      header: "On Hand",
      align: "right",
      cell: (item) => item.onHand,
    },
    {
      id: "reserved",
      header: "Reserved",
      align: "right",
      cellClassName: "text-muted-foreground",
      cell: (item) => item.reserved,
    },
    {
      id: "updatedAt",
      header: "Updated",
      hiddenOnMobile: "sm",
      cell: (item) => <DateCell value={item.updatedAt} />,
    },
    {
      id: "status",
      header: "Status",
      cell: (item) => {
        const status = STOCK_STATUS[item.status];
        return <DotStatus label={status.label} tone={status.tone} />;
      },
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (item) => (
        <div className="flex justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={restock.isPending}
            onClick={() => restock.mutate(item.id)}
          >
            <PackagePlus className="size-3.5" />
            <span>+25</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${item.sku}`}
            onClick={() => setEditing(item)}
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove ${item.sku}`}
            onClick={() => setDeleting(item)}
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
        Stock & Warehouses
      </h1>

      <div className="flex flex-col gap-3">
        <DataToolbar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search SKU or warehouse..."
        />

        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          getRowKey={(item) => item.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load warehouse stock"
          emptyTitle="No inventory records found"
          pagination={
            data
              ? {
                  page: data.page,
                  totalPages: data.totalPages,
                  totalCount: data.totalCount,
                  itemLabel: { one: "SKU", other: "SKUs" },
                  onPageChange: setPage,
                }
              : undefined
          }
        />
      </div>

      {editing && (
        <AdjustStockDialog
          key={editing.id}
          item={editing}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Remove ${deleting?.sku ?? ""}?`}
        description="Removes this SKU allocation from the warehouse ledger."
        isPending={deleteStock.isPending}
        onConfirm={() => {
          if (!deleting) return;
          deleteStock.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
          });
        }}
      />
    </div>
  );
}

function AdjustStockDialog({
  item,
  onClose,
}: {
  item: WarehouseStock;
  onClose: () => void;
}) {
  const update = useUpdateStockItem();
  const [onHand, setOnHand] = useState(String(item.onHand));
  const [reorderPoint, setReorderPoint] = useState(String(item.reorderPoint));

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adjust stock · {item.sku}</DialogTitle>
          <DialogDescription>{item.productName}</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            update.mutate(
              {
                id: item.id,
                onHand: Number(onHand) || 0,
                reorderPoint: Number(reorderPoint) || 1,
              },
              { onSuccess: onClose },
            );
          }}
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="stk-onhand">On hand units</Label>
              <Input
                id="stk-onhand"
                type="number"
                min="0"
                value={onHand}
                onChange={(e) => setOnHand(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="stk-reorder">Reorder threshold</Label>
              <Input
                id="stk-reorder"
                type="number"
                min="1"
                value={reorderPoint}
                onChange={(e) => setReorderPoint(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={update.isPending}>
              {update.isPending ? "Saving..." : "Save adjustment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
