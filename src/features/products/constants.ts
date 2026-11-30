import type { ProductCategory, ProductStatus } from "./types";

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Apparel",
  "Footwear",
  "Outerwear",
  "Accessories",
];

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  active: "In Stock",
  low_stock: "Low Stock",
  out_of_stock: "Out of Stock",
};
