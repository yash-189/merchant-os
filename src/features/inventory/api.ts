import { Endpoints, type Http } from "@/lib/http";
import type {
  InventoryListParams,
  PurchaseOrder,
  PurchaseOrderStatus,
  Supplier,
  SupplierStatus,
  WarehouseStock,
} from "./types";

export function listWarehouseStock(http: Http, params: InventoryListParams) {
  return http.getPage<WarehouseStock>(Endpoints.inventory.stock, { params });
}

export function createStockItem(
  http: Http,
  input: {
    sku: string;
    productName: string;
    warehouse: string;
    onHand: number;
    reorderPoint: number;
  },
) {
  return http.post<WarehouseStock>(Endpoints.inventory.stock, input);
}

export function restockItem(http: Http, id: string) {
  return http.post<WarehouseStock>(Endpoints.inventory.restock(id));
}

export function updateStockItem(
  http: Http,
  id: string,
  input: {
    onHand?: number;
    reserved?: number;
    reorderPoint?: number;
    warehouse?: string;
  },
) {
  return http.patch<WarehouseStock>(Endpoints.inventory.stockOne(id), input);
}

export function deleteStockItem(http: Http, id: string) {
  return http.delete(Endpoints.inventory.stockOne(id));
}

export function listPurchaseOrders(http: Http, params: InventoryListParams) {
  return http.getPage<PurchaseOrder>(Endpoints.inventory.purchaseOrders, {
    params,
  });
}

export function createPurchaseOrder(
  http: Http,
  input: {
    supplierName: string;
    warehouse: string;
    sku?: string;
    itemsCount: number;
    totalCents: number;
  },
) {
  return http.post<PurchaseOrder>(Endpoints.inventory.purchaseOrders, input);
}

export function updatePurchaseOrderStatus(
  http: Http,
  id: string,
  status: PurchaseOrderStatus,
) {
  return http.patch<PurchaseOrder>(Endpoints.inventory.purchaseOrderOne(id), {
    status,
  });
}

export function deletePurchaseOrder(http: Http, id: string) {
  return http.delete(Endpoints.inventory.purchaseOrderOne(id));
}

export function listSuppliers(http: Http, params: InventoryListParams) {
  return http.getPage<Supplier>(Endpoints.inventory.suppliers, { params });
}

export function createSupplier(
  http: Http,
  input: {
    name: string;
    contactEmail: string;
    region: string;
    leadTimeDays: number;
  },
) {
  return http.post<Supplier>(Endpoints.inventory.suppliers, input);
}

export function updateSupplier(
  http: Http,
  id: string,
  input: {
    name?: string;
    contactEmail?: string;
    region?: string;
    leadTimeDays?: number;
    status?: SupplierStatus;
  },
) {
  return http.patch<Supplier>(Endpoints.inventory.supplierOne(id), input);
}

export function deleteSupplier(http: Http, id: string) {
  return http.delete(Endpoints.inventory.supplierOne(id));
}
