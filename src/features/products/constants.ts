import { WAREHOUSES } from "@/shared/constants/commerce";
import type { DotTone } from "@/ui/components/table/DotStatus";
import type { ProductCategory, ProductChannel, ProductStatus } from "./types";

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Apparel",
  "Footwear",
  "Outerwear",
  "Accessories",
];

export const PRODUCT_STATUS_META: Record<
  ProductStatus,
  { label: string; tone: DotTone }
> = {
  active: { label: "In Stock", tone: "green" },
  low_stock: { label: "Low Stock", tone: "amber" },
  out_of_stock: { label: "Out of Stock", tone: "muted" },
};

export const PRODUCT_WAREHOUSES = WAREHOUSES;

export const PRODUCT_CHANNELS: { value: ProductChannel; label: string }[] = [
  { value: "online", label: "Online Store" },
  { value: "pos", label: "Point of Sale" },
  { value: "wholesale", label: "B2B Wholesale" },
];

export function deriveProductStatus(
  stock: number,
  reorderPoint = 10,
): ProductStatus {
  if (stock <= 0) return "out_of_stock";
  if (stock <= reorderPoint) return "low_stock";
  return "active";
}
