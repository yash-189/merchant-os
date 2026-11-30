"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { workspaceKeys } from "@/features/workspace";
import { clientHttp } from "@/lib/http";
import { toast } from "@/lib/toast";
import { createProduct, deleteProduct, updateProduct } from "../api";
import { productKeys } from "../queries";
import type { CreateProductInput } from "../types";

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateProductInput) => createProduct(clientHttp, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("Product created.");
    },
    onError: () => {
      toast.error("Couldn't create product.");
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Partial<CreateProductInput>;
    }) => updateProduct(clientHttp, id, values),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: productKeys.detail(updated.id),
      });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("Product saved.");
    },
    onError: () => {
      toast.error("Couldn't update product.");
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteProduct(clientHttp, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("Product deleted.");
    },
    onError: () => {
      toast.error("Couldn't delete product.");
    },
  });
}
