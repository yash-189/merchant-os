export type StockStatus = "healthy" | "low_stock" | "out_of_stock";
export type SupplierStatus = "preferred" | "active" | "review";
export type PurchaseOrderStatus =
  | "draft"
  | "in_transit"
  | "received"
  | "delayed";

export interface WarehouseStock {
  id: string;
  sku: string;
  productName: string;
  warehouse: string;
  onHand: number;
  reserved: number;
  reorderPoint: number;
  status: StockStatus;
  updatedAt: string;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  contactEmail: string;
  region: string;
  leadTimeDays: number;
  activeSkus: number;
  status: SupplierStatus;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierName: string;
  warehouse: string;
  sku?: string;
  itemsCount: number;
  totalCents: number;
  expectedDate: string;
  status: PurchaseOrderStatus;
}

export interface InventoryListParams {
  page: number;
  search?: string;
  status?: string;
}
