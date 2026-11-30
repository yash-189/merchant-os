"use client";

import { ListFilter, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Routes } from "@/lib/routes";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { formatMoney } from "@/shared/utils/formatMoney";
import { UserAvatar } from "@/ui/components/avatar/UserAvatar";
import { ConfirmDialog } from "@/ui/components/feedback/ConfirmDialog";
import { type DataColumn, DataTable } from "@/ui/components/table/DataTable";
import { DataToolbar } from "@/ui/components/table/DataToolbar";
import { DateCell } from "@/ui/components/table/DateCell";
import { Button } from "@/ui/primitives/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/primitives/select";
import { ORDER_STATUS_FILTERS } from "../constants";
import { useDeleteOrder, useOrders } from "../hooks/useOrders";
import type {
  Order,
  OrderFilters,
  OrderStatusFilter,
} from "../types/order.types";
import { parseOrderFilters, toOrderSearchParams } from "../utils/filters";
import { OrderFormDialog } from "./OrderFormDialog";
import { OrderStatusBadge } from "./OrderStatusBadge";

const STATUS_ITEMS = ORDER_STATUS_FILTERS.map((status) => ({
  value: status,
  label:
    status === "all"
      ? "All statuses"
      : `${status.charAt(0).toUpperCase()}${status.slice(1)}`,
}));

type SortField = "number" | "customer" | "date" | "status" | "total";

function sortOrders(items: Order[], field: SortField, dir: "asc" | "desc") {
  const factor = dir === "asc" ? 1 : -1;
  return [...items].sort((a, b) => {
    if (field === "total") return (a.total - b.total) * factor;
    if (field === "date") {
      return (Date.parse(a.createdAt) - Date.parse(b.createdAt)) * factor;
    }
    if (field === "customer") {
      return a.customer.name.localeCompare(b.customer.name) * factor;
    }
    if (field === "status") return a.status.localeCompare(b.status) * factor;
    return a.number.localeCompare(b.number) * factor;
  });
}

export function OrdersScreen() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-semibold text-sm tracking-tight">Order List</h1>
      <OrdersContent />
    </div>
  );
}

function OrdersContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filters = parseOrderFilters(searchParams);

  const [searchText, setSearchText] = useState(filters.search);
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [createOpen, setCreateOpen] = useState(false);
  const [deleting, setDeleting] = useState<Order | null>(null);
  const debouncedSearch = useDebouncedValue(searchText, 250);
  const deleteOrder = useDeleteOrder();

  useEffect(() => {
    if (debouncedSearch === filters.search) return;
    const qs = toOrderSearchParams({
      ...filters,
      search: debouncedSearch,
      page: 1,
    }).toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [debouncedSearch, filters, pathname, router]);

  const navigateWith = (next: Partial<OrderFilters>) => {
    const qs = toOrderSearchParams({ ...filters, ...next }).toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const { data, isPending, isError, refetch } = useOrders(filters);
  const items = sortOrders(data?.items ?? [], sortField, sortDir);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }
    setSortField(field);
    setSortDir("asc");
  };

  const toggleAll = (checked: boolean) => {
    const next: Record<string, boolean> = {};
    for (const order of items) {
      next[order.id] = checked;
    }
    setSelectedIds(next);
  };

  const columns: DataColumn<Order>[] = [
    {
      id: "number",
      header: "Order ID",
      sortActive: sortField === "number",
      onSort: () => toggleSort("number"),
      cell: (order) => (
        <Link
          href={Routes.order(order.id)}
          className="font-medium underline-offset-4 hover:underline"
        >
          {order.number}
        </Link>
      ),
    },
    {
      id: "customer",
      header: "Customer",
      sortActive: sortField === "customer",
      onSort: () => toggleSort("customer"),
      cell: (order) => (
        <div className="flex items-center gap-2.5">
          <UserAvatar
            name={order.customer.name}
            seed={order.customer.email || order.customer.id}
          />
          <span>{order.customer.name}</span>
        </div>
      ),
    },
    {
      id: "date",
      header: "Date",
      hiddenOnMobile: "sm",
      sortActive: sortField === "date",
      onSort: () => toggleSort("date"),
      cell: (order) => <DateCell value={order.createdAt} />,
    },
    {
      id: "status",
      header: "Status",
      sortActive: sortField === "status",
      onSort: () => toggleSort("status"),
      cell: (order) => <OrderStatusBadge status={order.status} />,
    },
    {
      id: "total",
      header: "Total",
      align: "right",
      sortActive: sortField === "total",
      onSort: () => toggleSort("total"),
      cell: (order) => formatMoney(order.total),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headerClassName: "w-12",
      ignoreRowClick: true,
      cell: (order) => (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete order ${order.number}`}
            onClick={() => setDeleting(order)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      <DataToolbar
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search orders..."
        onAdd={() => setCreateOpen(true)}
        addLabel="New order"
        onToggleSort={() => toggleSort("date")}
        filterSlot={
          <Select
            items={STATUS_ITEMS}
            value={filters.status}
            onValueChange={(value) => {
              if (!value) return;
              navigateWith({
                status: value as OrderStatusFilter,
                page: 1,
              });
            }}
          >
            <SelectTrigger className="h-8 gap-1.5 border-transparent bg-transparent px-2 text-xs shadow-none hover:bg-foreground/5">
              <ListFilter className="size-3.5 text-foreground/70" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <DataTable
        columns={columns}
        rows={items}
        getRowKey={(order) => order.id}
        isPending={isPending}
        isError={isError}
        onRetry={() => refetch()}
        errorTitle="Couldn't load orders"
        emptyTitle="No orders match your filters"
        skeletonClassName="h-96 w-full rounded-xl"
        onRowClick={(order) => router.push(Routes.order(order.id))}
        selection={{
          selectedIds,
          allLabel: "Select all orders",
          getRowLabel: (order) => `Select order ${order.number}`,
          onToggleAll: toggleAll,
          onToggleRow: (order) =>
            setSelectedIds((prev) => ({
              ...prev,
              [order.id]: !prev[order.id],
            })),
        }}
        pagination={
          data
            ? {
                page: data.page,
                totalPages: data.totalPages,
                totalCount: data.totalCount,
                itemLabel: { one: "order", other: "orders" },
                onPageChange: (next) => navigateWith({ page: next }),
              }
            : undefined
        }
      />

      <OrderFormDialog open={createOpen} onOpenChange={setCreateOpen} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete order ${deleting?.number ?? ""}?`}
        description="This removes the order from your MerchantOS workspace."
        isPending={deleteOrder.isPending}
        onConfirm={() => {
          if (!deleting) return;
          deleteOrder.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
          });
        }}
      />
    </div>
  );
}
