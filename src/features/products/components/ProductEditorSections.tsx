"use client";

import { Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Controller, type UseFormReturn, useFieldArray } from "react-hook-form";
import { Routes } from "@/lib/routes";
import { formatDate } from "@/shared/utils/formatDate";
import { formatMoney, moneyLabel } from "@/shared/utils/formatMoney";
import { DotStatus } from "@/ui/components/table/DotStatus";
import { Button } from "@/ui/primitives/button";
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
  deriveProductStatus,
  PRODUCT_CATEGORIES,
  PRODUCT_CHANNELS,
  PRODUCT_STATUS_META,
  PRODUCT_WAREHOUSES,
} from "../constants";
import type { CreateProductFormValues } from "../schemas";
import type { Product, ProductChannel } from "../types";

const CATEGORY_ITEMS = PRODUCT_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

const WAREHOUSE_ITEMS = PRODUCT_WAREHOUSES.map((warehouse) => ({
  value: warehouse,
  label: warehouse,
}));

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-destructive text-xs">
      {message}
    </p>
  );
}

function parseOptionalNumber(raw: string): number | null {
  if (!raw.trim()) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

export function ProductDetailsCard({
  form,
}: {
  form: UseFormReturn<CreateProductFormValues>;
}) {
  const { errors } = form.formState;

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="mb-4 font-semibold text-sm">Product Details</h2>

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_180px]">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prod-name">Product Name</Label>
            <Input
              id="prod-name"
              placeholder="Water-Resistant Merino Overshirt"
              className="text-xs"
              {...form.register("name")}
            />
            <FieldError message={errors.name?.message} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prod-sku">Primary SKU</Label>
            <Input
              id="prod-sku"
              placeholder="BW-109"
              className="font-mono text-xs"
              {...form.register("sku")}
            />
            <FieldError message={errors.sku?.message} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prod-brand">Brand / Vendor</Label>
            <Input
              id="prod-brand"
              placeholder="MerchantOS Core"
              className="text-xs"
              {...form.register("brand")}
            />
            <FieldError message={errors.brand?.message} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prod-category">Category</Label>
            <Controller
              control={form.control}
              name="category"
              render={({ field }) => (
                <Select
                  items={CATEGORY_ITEMS}
                  value={field.value}
                  onValueChange={(val) => val && field.onChange(val)}
                >
                  <SelectTrigger id="prod-category" className="w-full text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORY_ITEMS.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prod-description">Description</Label>
          <textarea
            id="prod-description"
            rows={3}
            placeholder="Describe fabric, sizing, technical specs, and care instructions..."
            className="w-full rounded-md border border-input bg-transparent px-2.5 py-2 text-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
            {...form.register("description")}
          />
          <FieldError message={errors.description?.message} />
        </div>
      </div>
    </section>
  );
}

export function ProductPricingCard({
  form,
}: {
  form: UseFormReturn<CreateProductFormValues>;
}) {
  const { errors } = form.formState;
  const priceDollars = form.watch("priceDollars") || 0;
  const compareAtDollars = form.watch("compareAtDollars");
  const costDollars = form.watch("costDollars");

  const hasCost = typeof costDollars === "number" && costDollars >= 0;
  const profitCents = hasCost
    ? Math.round((priceDollars - costDollars) * 100)
    : null;
  const marginPct =
    hasCost && priceDollars > 0
      ? (((priceDollars - costDollars) / priceDollars) * 100).toFixed(1)
      : null;
  const discountPct =
    typeof compareAtDollars === "number" && compareAtDollars > priceDollars
      ? Math.round(((compareAtDollars - priceDollars) / compareAtDollars) * 100)
      : null;

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="mb-4 font-semibold text-sm">Pricing & Margin</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prod-price">{moneyLabel("Selling Price")}</Label>
          <Input
            id="prod-price"
            type="number"
            step="0.01"
            className="text-xs tabular-nums"
            {...form.register("priceDollars", { valueAsNumber: true })}
          />
          <FieldError message={errors.priceDollars?.message} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prod-compare">{moneyLabel("Compare-at Price")}</Label>
          <Controller
            control={form.control}
            name="compareAtDollars"
            render={({ field }) => (
              <Input
                id="prod-compare"
                type="number"
                step="0.01"
                placeholder="Optional MSRP"
                className="text-xs tabular-nums"
                value={field.value ?? ""}
                onChange={(event) =>
                  field.onChange(parseOptionalNumber(event.target.value))
                }
              />
            )}
          />
          <FieldError message={errors.compareAtDollars?.message} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prod-cost">Cost per Item (COGS)</Label>
          <Controller
            control={form.control}
            name="costDollars"
            render={({ field }) => (
              <Input
                id="prod-cost"
                type="number"
                step="0.01"
                placeholder="Unit cost"
                className="text-xs tabular-nums"
                value={field.value ?? ""}
                onChange={(event) =>
                  field.onChange(parseOptionalNumber(event.target.value))
                }
              />
            )}
          />
          <FieldError message={errors.costDollars?.message} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 divide-x divide-border rounded-md border border-border bg-surface-card">
        <div className="px-3 py-2.5">
          <span className="block text-[11px] text-muted-foreground">
            Profit / Unit
          </span>
          <span className="font-medium text-xs tabular-nums">
            {profitCents === null ? "—" : formatMoney(profitCents)}
          </span>
        </div>
        <div className="px-3 py-2.5">
          <span className="block text-[11px] text-muted-foreground">
            Gross Margin
          </span>
          <span className="font-medium text-xs tabular-nums">
            {marginPct === null ? "—" : `${marginPct}%`}
          </span>
        </div>
        <div className="px-3 py-2.5">
          <span className="block text-[11px] text-muted-foreground">
            Markdown
          </span>
          <span className="font-medium text-xs tabular-nums">
            {discountPct === null ? "No markdown" : `${discountPct}% off`}
          </span>
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs">
        <input
          type="checkbox"
          className="size-3.5 rounded-sm accent-primary"
          {...form.register("taxable")}
        />
        <span>Charge GST on this product</span>
      </label>
    </section>
  );
}

export function ProductVariantsCard({
  form,
}: {
  form: UseFormReturn<CreateProductFormValues>;
}) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "variants",
  });

  const baseSku = form.watch("sku") || "BW-NEW";
  const basePrice = form.watch("priceDollars") || 49;

  const syncStockFromVariants = () => {
    const current = form.getValues("variants");
    const total = current.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
    form.setValue("stock", total, { shouldDirty: true, shouldValidate: true });
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold text-sm">Variants & Options</h2>
          <p className="text-muted-foreground text-xs">
            Manage size, color, and per-option SKU inventory.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {fields.length > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={syncStockFromVariants}
            >
              Sum stock ({fields.length})
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              append({
                id: `var_${Date.now().toString(36)}`,
                option: "",
                sku: `${baseSku.toUpperCase()}-V${fields.length + 1}`,
                priceDollars: basePrice,
                stock: 10,
              })
            }
          >
            <Plus className="size-3.5" />
            <span>Add variant</span>
          </Button>
        </div>
      </div>

      {fields.length === 0 ? (
        <div className="rounded-md border border-border border-dashed px-4 py-6 text-center text-muted-foreground text-xs">
          No variants configured. Add size or finish options above, or manage
          this as a single SKU.
        </div>
      ) : (
        <div className="space-y-2">
          <div className="hidden grid-cols-[1fr_130px_96px_80px_32px] gap-2 px-1 text-muted-foreground text-xs sm:grid">
            <span>Option (e.g. M / Olive)</span>
            <span>SKU</span>
            <span>{moneyLabel("Price")}</span>
            <span>Stock</span>
            <span className="sr-only">Remove</span>
          </div>

          {fields.map((field, index) => (
            <div
              key={field.id}
              className="grid grid-cols-1 gap-2 rounded-md border border-border/70 p-2 sm:grid-cols-[1fr_130px_96px_80px_32px] sm:border-0 sm:p-0"
            >
              <Input
                placeholder="M / Obsidian"
                className="text-xs"
                {...form.register(`variants.${index}.option`)}
              />
              <Input
                placeholder="SKU-M"
                className="font-mono text-xs"
                {...form.register(`variants.${index}.sku`)}
              />
              <Input
                type="number"
                step="0.01"
                className="text-xs tabular-nums"
                {...form.register(`variants.${index}.priceDollars`, {
                  valueAsNumber: true,
                })}
              />
              <Input
                type="number"
                className="text-xs tabular-nums"
                {...form.register(`variants.${index}.stock`, {
                  valueAsNumber: true,
                })}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove variant ${index + 1}`}
                onClick={() => remove(index)}
              >
                <Trash2 className="size-3.5 text-muted-foreground" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function ProductInventoryCard({
  form,
}: {
  form: UseFormReturn<CreateProductFormValues>;
}) {
  const { errors } = form.formState;

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="mb-4 font-semibold text-sm">Inventory & Fulfillment</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prod-warehouse">Primary Warehouse</Label>
          <Controller
            control={form.control}
            name="warehouse"
            render={({ field }) => (
              <Select
                items={WAREHOUSE_ITEMS}
                value={field.value}
                onValueChange={(val) => val && field.onChange(val)}
              >
                <SelectTrigger id="prod-warehouse" className="w-full text-xs">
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
            )}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prod-stock">Stock on Hand</Label>
          <Input
            id="prod-stock"
            type="number"
            className="text-xs tabular-nums"
            {...form.register("stock", { valueAsNumber: true })}
          />
          <FieldError message={errors.stock?.message} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prod-reorder">Reorder Threshold</Label>
          <Input
            id="prod-reorder"
            type="number"
            className="text-xs tabular-nums"
            {...form.register("reorderPoint", { valueAsNumber: true })}
          />
          <FieldError message={errors.reorderPoint?.message} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prod-barcode">Barcode (UPC / EAN)</Label>
          <Input
            id="prod-barcode"
            placeholder="8901425010992"
            className="font-mono text-xs"
            {...form.register("barcode")}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="prod-weight">Shipping Weight (grams)</Label>
          <Input
            id="prod-weight"
            type="number"
            className="text-xs tabular-nums"
            {...form.register("weightGrams", { valueAsNumber: true })}
          />
          <FieldError message={errors.weightGrams?.message} />
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs">
        <input
          type="checkbox"
          className="size-3.5 rounded-sm accent-primary"
          {...form.register("trackInventory")}
        />
        <span>Track inventory and alert when stock falls below threshold</span>
      </label>
    </section>
  );
}

export function ProductSidebarRail({
  form,
  product,
}: {
  form: UseFormReturn<CreateProductFormValues>;
  product?: Product;
}) {
  const [tagDraft, setTagDraft] = useState("");
  const stock = form.watch("stock") || 0;
  const reorderPoint = form.watch("reorderPoint") || 10;
  const tags = form.watch("tags") ?? [];
  const channels = form.watch("channels") ?? [];
  const liveStatus = deriveProductStatus(stock, reorderPoint);
  const statusMeta = PRODUCT_STATUS_META[liveStatus];

  const toggleChannel = (channel: ProductChannel) => {
    const next = channels.includes(channel)
      ? channels.filter((c) => c !== channel)
      : [...channels, channel];
    form.setValue("channels", next, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const addTag = () => {
    const clean = tagDraft.trim().toLowerCase();
    if (!clean || tags.includes(clean)) {
      setTagDraft("");
      return;
    }
    form.setValue("tags", [...tags, clean], { shouldDirty: true });
    setTagDraft("");
  };

  const removeTag = (target: string) => {
    form.setValue(
      "tags",
      tags.filter((t) => t !== target),
      { shouldDirty: true },
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-2xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-sm">Availability</h2>
          <DotStatus label={statusMeta.label} tone={statusMeta.tone} />
        </div>

        <p className="mb-2.5 text-muted-foreground text-xs">Sales Channels</p>
        <div className="space-y-2">
          {PRODUCT_CHANNELS.map((channel) => (
            <label
              key={channel.value}
              className="flex cursor-pointer items-center justify-between rounded-md border border-border/70 px-3 py-2 text-xs hover:bg-muted/35"
            >
              <span>{channel.label}</span>
              <input
                type="checkbox"
                checked={channels.includes(channel.value)}
                onChange={() => toggleChannel(channel.value)}
                className="size-3.5 rounded-sm accent-primary"
              />
            </label>
          ))}
        </div>
        <FieldError message={form.formState.errors.channels?.message} />
      </section>

      <section className="rounded-2xl border border-border bg-card p-4">
        <h2 className="mb-3 font-semibold text-sm">Catalog Tags</h2>

        <div className="flex gap-1.5">
          <Input
            value={tagDraft}
            onChange={(event) => setTagDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addTag();
              }
            }}
            placeholder="Add tag..."
            className="text-xs"
          />
          <Button type="button" variant="outline" onClick={addTag}>
            Add
          </Button>
        </div>

        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface-card px-2 py-0.5 text-xs"
              >
                <span>{tag}</span>
                <button
                  type="button"
                  aria-label={`Remove tag ${tag}`}
                  onClick={() => removeTag(tag)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {product && (
        <section className="rounded-2xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-sm">Performance</h2>
            <Link
              href={Routes.inventory}
              className="text-muted-foreground text-xs underline-offset-4 hover:text-foreground hover:underline"
            >
              Stock log
            </Link>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Units Sold</span>
              <span className="font-medium tabular-nums">
                {product.soldQuantity}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Gross Revenue</span>
              <span className="font-medium tabular-nums">
                {formatMoney(product.priceCents * product.soldQuantity)}
              </span>
            </div>
            <div className="flex justify-between border-border border-t pt-2">
              <span className="text-muted-foreground">Created</span>
              <span>{formatDate(product.createdAt)}</span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
