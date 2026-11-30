"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { workspaceKeys } from "@/features/workspace";
import { clientHttp } from "@/lib/http";
import { toast } from "@/lib/toast";
import { createOrder, deleteOrder } from "../api/orders.api";
import { orderKeys } from "../queries/keys";
import { orderQueries } from "../queries/orders.queries";
import type { OrderFilters, OrderStatus } from "../types/order.types";

export function useOrders(filters: OrderFilters) {
  return useQuery(orderQueries.list(clientHttp, filters));
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      customerId: string;
      total: number;
      status: OrderStatus;
    }) => createOrder(clientHttp, input),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`Order ${created.number} created.`);
    },
    onError: () => {
      toast.error("Couldn't create order.");
    },
  });
}

export function useDeleteOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteOrder(clientHttp, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("Order deleted.");
    },
    onError: () => {
      toast.error("Couldn't delete order.");
    },
  });
}
