"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Routes } from "@/lib/routes";
import { DEFAULT_WAREHOUSE } from "@/shared/constants/commerce";
import { ConfirmDialog } from "@/ui/components/feedback/ConfirmDialog";
import { ErrorState } from "@/ui/components/feedback/ErrorState";
import { DotStatus } from "@/ui/components/table/DotStatus";
import { Button } from "@/ui/primitives/button";
import { Skeleton } from "@/ui/primitives/skeleton";
import { deriveProductStatus, PRODUCT_STATUS_META } from "../constants";
import {
  useCreateProduct,
  useDeleteProduct,
  useUpdateProduct,
} from "../hooks/useCreateProduct";
import { useProduct } from "../hooks/useProducts";
import { type CreateProductFormValues, createProductSchema } from "../schemas";
import type { Product, ProductCategory, ProductChannel } from "../types";
import {
  ProductDetailsCard,
  ProductInventoryCard,
  ProductPricingCard,
  ProductSidebarRail,
  ProductVariantsCard,
} from "./ProductEditorSections";

function toDefaultValues(product?: Product): CreateProductFormValues {
  if (!product) {
    return {
      sku: "",
      name: "",
      description: "",
      brand: "MerchantOS Core",
      category: "Apparel",
      priceDollars: 2499,
      compareAtDollars: null,
      costDollars: 950,
      taxable: true,
      stock: 25,
      reorderPoint: 10,
      warehouse: DEFAULT_WAREHOUSE,
      barcode: "",
      weightGrams: 320,
      trackInventory: true,
      tags: [],
      channels: ["online", "pos"],
      variants: [],
    };
  }

  return {
    sku: product.sku,
    name: product.name,
    description: product.description ?? "",
    brand: product.brand ?? "MerchantOS Core",
    category: product.category,
    priceDollars: product.priceCents / 100,
    compareAtDollars:
      typeof product.compareAtPriceCents === "number"
        ? product.compareAtPriceCents / 100
        : null,
    costDollars:
      typeof product.costCents === "number" ? product.costCents / 100 : null,
    taxable: product.taxable ?? true,
    stock: product.stock,
    reorderPoint: product.reorderPoint ?? 10,
    warehouse: product.warehouse ?? DEFAULT_WAREHOUSE,
    barcode: product.barcode ?? "",
    weightGrams: product.weightGrams ?? 300,
    trackInventory: product.trackInventory ?? true,
    tags: product.tags ?? [],
    channels: product.channels?.length ? product.channels : ["online"],
    variants: (product.variants ?? []).map((variant) => ({
      id: variant.id,
      option: variant.option,
      sku: variant.sku,
      priceDollars: variant.priceCents / 100,
      stock: variant.stock,
    })),
  };
}

export function ProductEditorScreen({ id }: { id?: string }) {
  if (!id) {
    return <ProductEditorForm />;
  }
  return <EditProductLoader id={id} />;
}

function EditProductLoader({ id }: { id: string }) {
  const { data, isPending, isError, refetch } = useProduct(id);

  if (isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex flex-col gap-4">
        <Link
          href={Routes.products}
          className="inline-flex items-center gap-1.5 text-muted-foreground text-xs hover:text-foreground"
        >
          <ArrowLeftIcon className="size-3.5" />
          <span>Products</span>
        </Link>
        <ErrorState title="Product not found" onRetry={() => refetch()} />
      </div>
    );
  }

  return <ProductEditorForm key={data.id} product={data} />;
}

function ProductEditorForm({ product }: { product?: Product }) {
  const router = useRouter();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const form = useForm<CreateProductFormValues>({
    resolver: zodResolver(createProductSchema),
    defaultValues: toDefaultValues(product),
  });

  const isPending = createProduct.isPending || updateProduct.isPending;
  const stock = form.watch("stock") || 0;
  const reorderPoint = form.watch("reorderPoint") || 10;
  const liveStatus = deriveProductStatus(stock, reorderPoint);
  const statusMeta = PRODUCT_STATUS_META[liveStatus];

  const submitLabel = product ? "Save changes" : "Create product";

  const onSubmit = form.handleSubmit((values) => {
    const payload = {
      sku: values.sku,
      name: values.name,
      description: values.description,
      brand: values.brand,
      category: values.category as ProductCategory,
      priceCents: Math.round(values.priceDollars * 100),
      compareAtPriceCents:
        values.compareAtDollars === null
          ? null
          : Math.round(values.compareAtDollars * 100),
      costCents:
        values.costDollars === null
          ? null
          : Math.round(values.costDollars * 100),
      taxable: values.taxable,
      stock: values.stock,
      reorderPoint: values.reorderPoint,
      warehouse: values.warehouse,
      barcode: values.barcode,
      weightGrams: values.weightGrams,
      trackInventory: values.trackInventory,
      tags: values.tags,
      channels: values.channels as ProductChannel[],
      variants: values.variants.map((variant) => ({
        id: variant.id,
        option: variant.option,
        sku: variant.sku,
        priceCents: Math.round(variant.priceDollars * 100),
        stock: variant.stock,
      })),
    };

    if (product) {
      updateProduct.mutate(
        { id: product.id, values: payload },
        {
          onSuccess: () => router.push(Routes.products),
        },
      );
      return;
    }

    createProduct.mutate(payload, {
      onSuccess: () => router.push(Routes.products),
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href={Routes.products}
            className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon className="size-3.5" />
            <span>Products</span>
          </Link>
          <span className="text-muted-foreground">/</span>
          <h1 className="font-semibold text-sm tracking-tight">
            {product ? product.name : "New Product"}
          </h1>
          <DotStatus label={statusMeta.label} tone={statusMeta.tone} />
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(Routes.products)}
          >
            Cancel
          </Button>
          {product && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={`Delete ${product.name}`}
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 className="size-3.5" />
            </Button>
          )}
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : submitLabel}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-5">
          <ProductDetailsCard form={form} />
          <ProductPricingCard form={form} />
          <ProductVariantsCard form={form} />
          <ProductInventoryCard form={form} />
        </div>

        <ProductSidebarRail form={form} product={product} />
      </div>

      {product && (
        <ConfirmDialog
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          title={`Delete ${product.name}?`}
          description="This removes the product SKU and variants from your MerchantOS catalog."
          isPending={deleteProduct.isPending}
          onConfirm={() => {
            deleteProduct.mutate(product.id, {
              onSuccess: () => router.push(Routes.products),
            });
          }}
        />
      )}
    </form>
  );
}
