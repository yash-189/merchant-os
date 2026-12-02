"use client";

import { CheckCircle2, Trash2 } from "lucide-react";
import { useState } from "react";
import { DEFAULT_WAREHOUSE, WAREHOUSES } from "@/shared/constants/commerce";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { formatMoney, moneyLabel } from "@/shared/utils/formatMoney";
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
  useCreatePurchaseOrder,
  useDeletePurchaseOrder,
  usePurchaseOrders,
  useSuppliers,
  useUpdatePurchaseOrderStatus,
  useWarehouseStock,
} from "../hooks/useInventory";
import type { PurchaseOrder, PurchaseOrderStatus } from "../types";

const PO_STATUS: Record<PurchaseOrderStatus, { label: string; tone: DotTone }> =
  {
    draft: { label: "Draft", tone: "muted" },
    in_transit: { label: "In Transit", tone: "blue" },
    received: { label: "Received", tone: "green" },
    delayed: { label: "Delayed", tone: "amber" },
  };

const PO_FILTER_ITEMS = [
  { value: "all", label: "All statuses" },
  { value: "in_transit", label: "In Transit" },
  { value: "delayed", label: "Delayed" },
  { value: "received", label: "Received" },
  { value: "draft", label: "Draft" },
];

const WAREHOUSE_ITEMS = WAREHOUSES.map((w) => ({ value: w, label: w }));

export function PurchaseOrdersScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [deleting, setDeleting] = useState<PurchaseOrder | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const updateStatus = useUpdatePurchaseOrderStatus();
  const deletePo = useDeletePurchaseOrder();

  const { data, isPending, isError, refetch } = usePurchaseOrders({
    page,
    search: debouncedSearch.trim() || undefined,
    status: statusFilter,
  });

  const columns: DataColumn<PurchaseOrder>[] = [
    { id: "poNumber", header: "PO #", cell: (po) => po.poNumber },
    {
      id: "supplierName",
      header: "Supplier",
      cell: (po) => (
        <div>
          <div>{po.supplierName}</div>
          {po.sku && (
            <div className="font-mono text-muted-foreground text-xs">
              SKU {po.sku}
            </div>
          )}
        </div>
      ),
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
      <h1 className="font-semibold text-sm tracking-tight">Purchase Orders</h1>

      <div className="flex flex-col gap-3">
        <DataToolbar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search PO, SKU or supplier..."
          onAdd={() => setCreateOpen(true)}
          addLabel="New purchase order"
          filterSlot={
            <StatusFilterSelect
              items={PO_FILTER_ITEMS}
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
          getRowKey={(po) => po.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load purchase orders"
          emptyTitle="No purchase orders match your filters"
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

      <CreatePurchaseOrderDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.poNumber ?? ""}?`}
        description="Removes this purchase order record."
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

function CreatePurchaseOrderDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const createPo = useCreatePurchaseOrder();
  const suppliers = useSuppliers({ page: 1 });
  const stock = useWarehouseStock({ page: 1 });

  const supplierOptions = (suppliers.data?.items ?? []).map((s) => ({
    value: s.name,
    label: s.name,
  }));
  const skuOptions = (stock.data?.items ?? []).map((item) => ({
    value: item.sku,
    label: `${item.sku} · ${item.productName}`,
  }));

  const [supplierName, setSupplierName] = useState("");
  const [warehouse, setWarehouse] = useState<string>(DEFAULT_WAREHOUSE);
  const [sku, setSku] = useState("");
  const [itemsCount, setItemsCount] = useState("80");
  const [totalAmount, setTotalAmount] = useState("85000");

  const activeSupplier = supplierName || supplierOptions[0]?.value || "";
  const activeSku = sku || skuOptions[0]?.value || "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New purchase order</DialogTitle>
          <DialogDescription>
            Issue a restock purchase order linked to a supplier and SKU.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!activeSupplier) return;
            createPo.mutate(
              {
                supplierName: activeSupplier,
                warehouse,
                sku: activeSku || undefined,
                itemsCount: Number(itemsCount) || 50,
                totalCents: Math.round((Number(totalAmount) || 50000) * 100),
              },
              {
                onSuccess: () => onOpenChange(false),
              },
            );
          }}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="po-supplier">Supplier</Label>
            <Select
              items={supplierOptions}
              value={activeSupplier}
              onValueChange={(val) => val && setSupplierName(val)}
            >
              <SelectTrigger id="po-supplier" className="w-full">
                <SelectValue placeholder="Select supplier" />
              </SelectTrigger>
              <SelectContent>
                {supplierOptions.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="po-sku">Target SKU</Label>
              <Select
                items={skuOptions}
                value={activeSku}
                onValueChange={(val) => val && setSku(val)}
              >
                <SelectTrigger id="po-sku" className="w-full">
                  <SelectValue placeholder="Select SKU" />
                </SelectTrigger>
                <SelectContent>
                  {skuOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="po-wh">Destination warehouse</Label>
              <Select
                items={WAREHOUSE_ITEMS}
                value={warehouse}
                onValueChange={(val) => val && setWarehouse(val)}
              >
                <SelectTrigger id="po-wh" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WAREHOUSE_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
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
            <Button
              type="submit"
              disabled={createPo.isPending || !activeSupplier}
            >
              {createPo.isPending ? "Creating..." : "Create PO"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
