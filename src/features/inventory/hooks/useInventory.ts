"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { productKeys } from "@/features/products";
import { workspaceKeys } from "@/features/workspace";
import { clientHttp } from "@/lib/http";
import { toast } from "@/lib/toast";
import {
  createPurchaseOrder,
  createStockItem,
  createSupplier,
  deletePurchaseOrder,
  deleteStockItem,
  deleteSupplier,
  restockItem,
  updatePurchaseOrderStatus,
  updateStockItem,
  updateSupplier,
} from "../api";
import { inventoryKeys, inventoryQueries } from "../queries";
import type {
  InventoryListParams,
  PurchaseOrderStatus,
  SupplierStatus,
} from "../types";

export function useWarehouseStock(params: InventoryListParams) {
  return useQuery(inventoryQueries.stock(clientHttp, params));
}

export function useCreateStockItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      sku: string;
      productName: string;
      warehouse: string;
      onHand: number;
      reorderPoint: number;
    }) => createStockItem(clientHttp, input),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`Added ${created.sku} to ${created.warehouse}.`);
    },
    onError: () => toast.error("Couldn't add warehouse SKU."),
  });
}

export function useRestockItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => restockItem(clientHttp, id),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`Added +25 units to ${updated.sku}.`);
    },
    onError: () => toast.error("Couldn't restock SKU."),
  });
}

export function useUpdateStockItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      onHand,
      reserved,
      reorderPoint,
      warehouse,
    }: {
      id: string;
      onHand: number;
      reserved?: number;
      reorderPoint: number;
      warehouse?: string;
    }) =>
      updateStockItem(clientHttp, id, {
        onHand,
        reserved,
        reorderPoint,
        warehouse,
      }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`Updated stock for ${updated.sku}.`);
    },
    onError: () => toast.error("Couldn't update stock."),
  });
}

export function useDeleteStockItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteStockItem(clientHttp, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("Warehouse SKU removed.");
    },
    onError: () => toast.error("Couldn't remove SKU."),
  });
}

export function usePurchaseOrders(params: InventoryListParams) {
  return useQuery(inventoryQueries.purchaseOrders(clientHttp, params));
}

export function useCreatePurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      supplierName: string;
      warehouse: string;
      sku?: string;
      itemsCount: number;
      totalCents: number;
    }) => createPurchaseOrder(clientHttp, input),
    onSuccess: (po) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`Created ${po.poNumber}.`);
    },
    onError: () => toast.error("Couldn't create purchase order."),
  });
}

export function useUpdatePurchaseOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: PurchaseOrderStatus }) =>
      updatePurchaseOrderStatus(clientHttp, id, status),
    onSuccess: (po) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: productKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(
        po.status === "received"
          ? `${po.poNumber} received and stock updated.`
          : `${po.poNumber} marked ${po.status.replace("_", " ")}.`,
      );
    },
    onError: () => toast.error("Couldn't update purchase order."),
  });
}

export function useDeletePurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deletePurchaseOrder(clientHttp, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("Purchase order deleted.");
    },
    onError: () => toast.error("Couldn't delete purchase order."),
  });
}

export function useSuppliers(params: InventoryListParams) {
  return useQuery(inventoryQueries.suppliers(clientHttp, params));
}

export function useCreateSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      name: string;
      contactEmail: string;
      region: string;
      leadTimeDays: number;
    }) => createSupplier(clientHttp, input),
    onSuccess: (supplier) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`Added supplier ${supplier.name}.`);
    },
    onError: () => toast.error("Couldn't add supplier."),
  });
}

export function useUpdateSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: {
        name?: string;
        contactEmail?: string;
        region?: string;
        leadTimeDays?: number;
        status?: SupplierStatus;
      };
    }) => updateSupplier(clientHttp, id, values),
    onSuccess: (supplier) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`Updated ${supplier.name}.`);
    },
    onError: () => toast.error("Couldn't update supplier."),
  });
}

export function useDeleteSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteSupplier(clientHttp, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("Supplier removed.");
    },
    onError: () => toast.error("Couldn't remove supplier."),
  });
}
