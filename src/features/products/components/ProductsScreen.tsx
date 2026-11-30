"use client";

import { ListFilter, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Routes } from "@/lib/routes";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { formatMoney } from "@/shared/utils/formatMoney";
import { ConfirmDialog } from "@/ui/components/feedback/ConfirmDialog";
import { type DataColumn, DataTable } from "@/ui/components/table/DataTable";
import { DataToolbar } from "@/ui/components/table/DataToolbar";
import { DotStatus } from "@/ui/components/table/DotStatus";
import { Button } from "@/ui/primitives/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/primitives/select";
import { PRODUCT_CATEGORIES, PRODUCT_STATUS_META } from "../constants";
import { useDeleteProduct } from "../hooks/useCreateProduct";
import { useProducts } from "../hooks/useProducts";
import type { Product, ProductCategory } from "../types";

const CATEGORY_FILTER_ITEMS = [
  { value: "all", label: "All categories" },
  ...PRODUCT_CATEGORIES.map((category) => ({
    value: category,
    label: category,
  })),
];

export function ProductsScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [deleting, setDeleting] = useState<Product | null>(null);
  const deleteProduct = useDeleteProduct();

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

  const columns: DataColumn<Product>[] = [
    {
      id: "sku",
      header: "SKU",
      cellClassName: "font-mono text-muted-foreground",
      cell: (product) => product.sku,
    },
    {
      id: "name",
      header: "Product",
      cell: (product) => (
        <Link
          href={Routes.product(product.id)}
          className="font-medium underline-offset-4 hover:underline"
        >
          {product.name}
        </Link>
      ),
    },
    {
      id: "category",
      header: "Category",
      cell: (product) => product.category,
    },
    {
      id: "status",
      header: "Status",
      cell: (product) => (
        <DotStatus
          label={PRODUCT_STATUS_META[product.status].label}
          tone={PRODUCT_STATUS_META[product.status].tone}
        />
      ),
    },
    {
      id: "price",
      header: "Price",
      align: "right",
      cell: (product) => formatMoney(product.priceCents),
    },
    {
      id: "stock",
      header: "Stock",
      align: "right",
      cell: (product) => product.stock,
    },
    {
      id: "sold",
      header: "Sold",
      align: "right",
      cell: (product) => product.soldQuantity,
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headerClassName: "w-12",
      ignoreRowClick: true,
      cell: (product) => (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${product.name}`}
            onClick={() => setDeleting(product)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-semibold text-sm tracking-tight">Products</h1>

      <div className="flex flex-col gap-3">
        <DataToolbar
          searchValue={searchText}
          onSearchChange={setSearchText}
          searchPlaceholder="Search products..."
          onAdd={() => router.push(Routes.productNew)}
          addLabel="Add product"
          filterSlot={
            <Select
              items={CATEGORY_FILTER_ITEMS}
              value={category ?? "all"}
              onValueChange={(value) =>
                value && updateQuery({ category: value })
              }
            >
              <SelectTrigger className="h-8 gap-1.5 border-transparent bg-transparent px-2 text-xs shadow-none hover:bg-foreground/5">
                <ListFilter className="size-3.5 text-foreground/70" />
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
          }
        />

        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          getRowKey={(product) => product.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load products"
          emptyTitle="No products match your filters"
          skeletonClassName="h-64 w-full rounded-xl"
          onRowClick={(product) => router.push(Routes.product(product.id))}
          pagination={
            data
              ? {
                  page: data.page,
                  totalPages: data.totalPages,
                  totalCount: data.totalCount,
                  itemLabel: { one: "product", other: "products" },
                  onPageChange: (next) => updateQuery({ page: next }),
                }
              : undefined
          }
        />
      </div>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? ""}?`}
        description="This removes the SKU from your product catalog."
        isPending={deleteProduct.isPending}
        onConfirm={() => {
          if (!deleting) return;
          deleteProduct.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
          });
        }}
      />
    </div>
  );
}
