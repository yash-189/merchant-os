export type ProductCategory =
  | "Apparel"
  | "Footwear"
  | "Outerwear"
  | "Accessories";

export type ProductStatus = "active" | "low_stock" | "out_of_stock";

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  priceCents: number;
  stock: number;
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
  category: ProductCategory;
  priceCents: number;
  stock: number;
}
