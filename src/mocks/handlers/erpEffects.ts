import type {
  MockInvoice,
  MockPurchaseOrder,
  MockWarehouseStock,
} from "../data/erp";
import { db } from "../db";

export function deriveWarehouseStatus(onHand: number, reorderPoint: number) {
  if (onHand <= 0) return "out_of_stock" as const;
  if (onHand <= reorderPoint) return "low_stock" as const;
  return "healthy" as const;
}

export function deriveProductStatusFromStock(
  stock: number,
  reorderPoint: number,
) {
  if (stock <= 0) return "out_of_stock" as const;
  if (stock <= reorderPoint) return "low_stock" as const;
  return "active" as const;
}

export function syncProductFromStock(stockRow: MockWarehouseStock) {
  const product = db.products.find(
    (p) => p.sku.toUpperCase() === stockRow.sku.toUpperCase(),
  );
  if (!product) return;
  product.stock = stockRow.onHand;
  product.reorderPoint = stockRow.reorderPoint;
  product.warehouse = stockRow.warehouse;
  product.status = deriveProductStatusFromStock(
    stockRow.onHand,
    stockRow.reorderPoint,
  );
}

export function receivePurchaseOrderStock(po: MockPurchaseOrder) {
  const targetSku = po.sku?.trim().toUpperCase();
  const match =
    (targetSku &&
      db.warehouseStock.find((row) => row.sku.toUpperCase() === targetSku)) ||
    db.warehouseStock.find(
      (row) => row.warehouse === po.warehouse && row.status !== "healthy",
    ) ||
    db.warehouseStock.find((row) => row.warehouse === po.warehouse);

  if (!match) return;
  match.onHand += po.itemsCount;
  match.status = deriveWarehouseStatus(match.onHand, match.reorderPoint);
  match.updatedAt = new Date().toISOString();
  syncProductFromStock(match);
}

export function syncOrderFromInvoice(invoice: MockInvoice) {
  if (invoice.status !== "paid") return;
  const order = db.orders.find((o) => o.number === invoice.orderNumber);
  if (!order) return;
  if (order.status === "pending") {
    order.status = "paid";
  }
  const hasPayment = db.payments.some((p) => p.orderId === order.id);
  if (!hasPayment) {
    db.payments.push({
      id: `pay_${crypto.randomUUID().slice(0, 8)}`,
      orderId: order.id,
      amount: invoice.amountCents,
      method: "bank_transfer",
      createdAt: new Date().toISOString(),
    });
  }
}

