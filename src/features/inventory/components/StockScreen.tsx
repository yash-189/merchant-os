"use client";

import { PackagePlus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { DEFAULT_WAREHOUSE, WAREHOUSES } from "@/shared/constants/commerce";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/primitives/select";
import {
  useCreateStockItem,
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

const STOCK_FILTER_ITEMS = [
  { value: "all", label: "All statuses" },
  { value: "healthy", label: "Healthy" },
  { value: "low_stock", label: "Low Stock" },
  { value: "out_of_stock", label: "Out of Stock" },
];

const WAREHOUSE_ITEMS = WAREHOUSES.map((w) => ({ value: w, label: w }));

export function StockScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<WarehouseStock | null>(null);
  const [deleting, setDeleting] = useState<WarehouseStock | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const restock = useRestockItem();
  const deleteStock = useDeleteStockItem();

  const { data, isPending, isError, refetch } = useWarehouseStock({
    page,
    search: debouncedSearch.trim() || undefined,
    status: statusFilter,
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
      ignoreRowClick: true,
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
            className="text-muted-foreground hover:text-foreground"
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Remove ${item.sku}`}
            onClick={() => setDeleting(item)}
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
          onAdd={() => setCreateOpen(true)}
          addLabel="Add warehouse SKU"
          filterSlot={
            <StatusFilterSelect
              items={STOCK_FILTER_ITEMS}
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
          getRowKey={(item) => item.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load warehouse stock"
          emptyTitle="No inventory records match your filters"
          onRowClick={setEditing}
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

      <CreateStockDialog open={createOpen} onOpenChange={setCreateOpen} />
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

function CreateStockDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const create = useCreateStockItem();
  const [sku, setSku] = useState("");
  const [productName, setProductName] = useState("");
  const [warehouse, setWarehouse] = useState<string>(DEFAULT_WAREHOUSE);
  const [onHand, setOnHand] = useState("40");
  const [reorderPoint, setReorderPoint] = useState("15");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add warehouse SKU</DialogTitle>
          <DialogDescription>
            Allocate inventory to a MerchantOS fulfillment center.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            create.mutate(
              {
                sku,
                productName,
                warehouse,
                onHand: Number(onHand) || 0,
                reorderPoint: Number(reorderPoint) || 10,
              },
              {
                onSuccess: () => {
                  setSku("");
                  setProductName("");
                  onOpenChange(false);
                },
              },
            );
          }}
          className="flex flex-col gap-4"
        >
          <div className="grid grid-cols-[120px_1fr] gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="new-stk-sku">SKU</Label>
              <Input
                id="new-stk-sku"
                placeholder="BW-109"
                className="font-mono"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="new-stk-name">Product name</Label>
              <Input
                id="new-stk-name"
                placeholder="Oxford Utility Jacket"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="new-stk-wh">Warehouse</Label>
            <Select
              items={WAREHOUSE_ITEMS}
              value={warehouse}
              onValueChange={(val) => val && setWarehouse(val)}
            >
              <SelectTrigger id="new-stk-wh" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WAREHOUSE_ITEMS.map((wh) => (
                  <SelectItem key={wh.value} value={wh.value}>
                    {wh.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="new-stk-onhand">On hand units</Label>
              <Input
                id="new-stk-onhand"
                type="number"
                min="0"
                value={onHand}
                onChange={(e) => setOnHand(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="new-stk-reorder">Reorder threshold</Label>
              <Input
                id="new-stk-reorder"
                type="number"
                min="1"
                value={reorderPoint}
                onChange={(e) => setReorderPoint(e.target.value)}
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
              {create.isPending ? "Adding..." : "Add stock record"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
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
  const [warehouse, setWarehouse] = useState(item.warehouse);
  const [onHand, setOnHand] = useState(String(item.onHand));
  const [reserved, setReserved] = useState(String(item.reserved));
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
                warehouse,
                onHand: Number(onHand) || 0,
                reserved: Number(reserved) || 0,
                reorderPoint: Number(reorderPoint) || 1,
              },
              { onSuccess: onClose },
            );
          }}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="stk-wh">Warehouse</Label>
            <Select
              items={WAREHOUSE_ITEMS}
              value={warehouse}
              onValueChange={(val) => val && setWarehouse(val)}
            >
              <SelectTrigger id="stk-wh" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WAREHOUSE_ITEMS.map((wh) => (
                  <SelectItem key={wh.value} value={wh.value}>
                    {wh.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="stk-onhand">On hand</Label>
              <Input
                id="stk-onhand"
                type="number"
                min="0"
                value={onHand}
                onChange={(e) => setOnHand(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="stk-reserved">Reserved</Label>
              <Input
                id="stk-reserved"
                type="number"
                min="0"
                value={reserved}
                onChange={(e) => setReserved(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="stk-reorder">Reorder min</Label>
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
