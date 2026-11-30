"use client";

import { Plus, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { formatMoney } from "@/shared/utils/formatMoney";
import { EmptyState } from "@/ui/components/feedback/EmptyState";
import { ErrorState } from "@/ui/components/feedback/ErrorState";
import { Pagination } from "@/ui/components/navigation/Pagination";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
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
import { PRODUCT_CATEGORIES, PRODUCT_STATUS_LABELS } from "../constants";
import { useProducts } from "../hooks/useProducts";
import type { ProductCategory, ProductStatus } from "../types";
import { ProductFormDialog } from "./ProductFormDialog";

const CATEGORY_FILTER_ITEMS = [
  { value: "all", label: "All categories" },
  ...PRODUCT_CATEGORIES.map((category) => ({
    value: category,
    label: category,
  })),
];

const STATUS_BADGE_VARIANT: Record<
  ProductStatus,
  "default" | "secondary" | "destructive"
> = {
  active: "default",
  low_stock: "secondary",
  out_of_stock: "destructive",
};

export function ProductsScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [dialogOpen, setDialogOpen] = useState(false);

  const pageParam = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
  const categoryParam = searchParams.get("category") ?? "";
  const category = PRODUCT_CATEGORIES.includes(categoryParam as ProductCategory)
    ? (categoryParam as ProductCategory)
    : undefined;

  const [searchText, setSearchText] = useState(
    searchParams.get("search") ?? "",
  );
  const debouncedSearch = useDebouncedValue(searchText, 250);

  const { data, isPending, isError, refetch } = useProducts({
    page,
    search: debouncedSearch.trim() || undefined,
    category,
  });

  const updateQuery = (next: { page?: number; category?: string }) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next.page && next.page > 1) {
      params.set("page", String(next.page));
    } else if (next.page === 1) {
      params.delete("page");
    }
    if (next.category !== undefined) {
      if (next.category && next.category !== "all") {
        params.set("category", next.category);
      } else {
        params.delete("category");
      }
      params.delete("page");
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-semibold text-sm tracking-tight">Products</h1>
          <p className="text-muted-foreground text-xs">
            Catalog inventory, pricing, and units sold across MerchantOS.
          </p>
        </div>

        <Button size="sm" onClick={() => setDialogOpen(true)}>
          <Plus className="size-4" />
          Add product
        </Button>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-xs flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search SKU or product..."
                className="pl-8"
              />
            </div>

            <Select
              items={CATEGORY_FILTER_ITEMS}
              value={category ?? "all"}
              onValueChange={(value) =>
                value && updateQuery({ category: value })
              }
            >
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_FILTER_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isPending && <Skeleton className="h-64 w-full rounded-xl" />}
          {isError && (
            <ErrorState
              title="Couldn't load products"
              onRetry={() => refetch()}
            />
          )}
          {!isPending && !isError && data?.items.length === 0 && (
            <EmptyState title="No products match your filters" />
          )}

          {data && data.items.length > 0 && (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">SKU</TableHead>
                    <TableHead className="text-xs">Product</TableHead>
                    <TableHead className="text-xs">Category</TableHead>
                    <TableHead className="text-xs">Status</TableHead>
                    <TableHead className="text-right text-xs">Price</TableHead>
                    <TableHead className="text-right text-xs">Stock</TableHead>
                    <TableHead className="text-right text-xs">Sold</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.items.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-mono text-muted-foreground text-xs">
                        {product.sku}
                      </TableCell>
                      <TableCell className="font-medium text-xs sm:text-sm">
                        {product.name}
                      </TableCell>
                      <TableCell className="text-xs sm:text-sm">
                        {product.category}
                      </TableCell>
                      <TableCell>
                        <Badge variant={STATUS_BADGE_VARIANT[product.status]}>
                          {PRODUCT_STATUS_LABELS[product.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-xs tabular-nums sm:text-sm">
                        {formatMoney(product.priceCents)}
                      </TableCell>
                      <TableCell className="text-right text-xs tabular-nums sm:text-sm">
                        {product.stock}
                      </TableCell>
                      <TableCell className="text-right font-medium text-xs tabular-nums sm:text-sm">
                        {product.soldQuantity}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                totalCount={data.totalCount}
                itemLabel={{ one: "product", other: "products" }}
                onPageChange={(next) => updateQuery({ page: next })}
              />
            </>
          )}
        </CardContent>
      </Card>

      <ProductFormDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
