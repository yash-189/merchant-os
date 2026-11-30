"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clientHttp } from "@/lib/http";
import { toast } from "@/lib/toast";
import { createProduct } from "../api";
import { productKeys } from "../queries";
import type { CreateProductInput } from "../types";

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateProductInput) => createProduct(clientHttp, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      toast.success("Product created.");
    },
    onError: () => {
      toast.error("Couldn't create product.");
    },
  });
}
