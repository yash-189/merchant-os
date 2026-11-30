"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Routes } from "@/lib/routes";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { formatDate } from "@/shared/utils/formatDate";
import { EmptyState } from "@/ui/components/feedback/EmptyState";
import { ErrorState } from "@/ui/components/feedback/ErrorState";
import { Pagination } from "@/ui/components/navigation/Pagination";
import { Card, CardContent } from "@/ui/primitives/card";
import { Input } from "@/ui/primitives/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/primitives/select";
import { Skeleton } from "@/ui/primitives/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/primitives/table";
import { ORDER_STATUS_FILTERS } from "../constants";
import { useOrders } from "../hooks/useOrders";
import type { OrderFilters, OrderStatusFilter } from "../types/order.types";
import { parseOrderFilters, toOrderSearchParams } from "../utils/filters";
import { formatMoney } from "../utils/formatMoney";
import { OrderStatusBadge } from "./OrderStatusBadge";

const STATUS_ITEMS = ORDER_STATUS_FILTERS.map((status) => ({
  value: status,
  label:
    status === "all"
      ? "All statuses"
      : `${status.charAt(0).toUpperCase()}${status.slice(1)}`,
}));

export function OrdersScreen() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-semibold text-sm tracking-tight">Order List</h1>
        <p className="text-muted-foreground text-xs">
          Recent orders across all customers.
        </p>
      </div>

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
  const debouncedSearch = useDebouncedValue(searchText, 250);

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

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-xs flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search order # or customer..."
              className="pl-8"
            />
          </div>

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
            <SelectTrigger className="w-full sm:w-40">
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
        </div>

        {isPending && <Skeleton className="h-96 w-full rounded-xl" />}
        {isError && (
          <ErrorState title="Couldn't load orders" onRetry={() => refetch()} />
        )}
        {!isPending && !isError && data?.items.length === 0 && (
          <EmptyState title="No orders match your filters" />
        )}

        {data && data.items.length > 0 && (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Order ID</TableHead>
                  <TableHead className="text-xs">Customer</TableHead>
                  <TableHead className="text-xs">Status</TableHead>
                  <TableHead className="hidden text-xs sm:table-cell">
                    Date
                  </TableHead>
                  <TableHead className="text-right text-xs">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <Link
                        href={Routes.order(order.id)}
                        className="font-medium text-xs underline-offset-4 hover:underline sm:text-sm"
                      >
                        {order.number}
                      </Link>
                    </TableCell>
                    <TableCell className="text-xs sm:text-sm">
                      {order.customer.name}
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground text-xs sm:table-cell sm:text-sm">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell className="text-right font-medium text-xs tabular-nums sm:text-sm">
                      {formatMoney(order.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              totalCount={data.totalCount}
              itemLabel={{ one: "order", other: "orders" }}
              onPageChange={(next) => navigateWith({ page: next })}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}
