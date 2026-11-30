export type ProductCategory =
  | "Apparel"
  | "Footwear"
  | "Outerwear"
  | "Accessories";

export type ProductStatus = "active" | "low_stock" | "out_of_stock";

export type ProductChannel = "online" | "pos" | "wholesale";

export interface ProductVariant {
  id: string;
  option: string;
  sku: string;
  priceCents: number;
  stock: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  brand: string;
  category: ProductCategory;
  priceCents: number;
  compareAtPriceCents: number | null;
  costCents: number | null;
  taxable: boolean;
  stock: number;
  reorderPoint: number;
  warehouse: string;
  barcode: string;
  weightGrams: number;
  trackInventory: boolean;
  tags: string[];
  channels: ProductChannel[];
  variants: ProductVariant[];
  soldQuantity: number;
  status: ProductStatus;
  createdAt: string;
}

export interface ProductListParams {
  page: number;
  search?: string;
  category?: ProductCategory;
}

export interface CreateProductInput {
  sku: string;
  name: string;
  description: string;
  brand: string;
  category: ProductCategory;
  priceCents: number;
  compareAtPriceCents: number | null;
  costCents: number | null;
  taxable: boolean;
  stock: number;
  reorderPoint: number;
  warehouse: string;
  barcode: string;
  weightGrams: number;
  trackInventory: boolean;
  tags: string[];
  channels: ProductChannel[];
  variants: ProductVariant[];
}
