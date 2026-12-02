import { useMutation, useQueryClient } from "@tanstack/react-query";
import { workspaceKeys } from "@/features/workspace";
import { clientHttp } from "@/lib/http";
import { toast } from "@/lib/toast";
import { updateOrderStatus } from "../api/orders.api";
import { orderKeys } from "../queries/keys";
import type { Order, OrderStatus } from "../types/order.types";

// Optimistic: the new status shows at once and rolls back if the save fails.
export function useUpdateOrderStatus(id: string) {
  const queryClient = useQueryClient();
  const key = orderKeys.detail(id);

  return useMutation({
    mutationFn: (status: OrderStatus) =>
      updateOrderStatus(clientHttp, id, status),
    onMutate: async (status) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Order>(key);
      if (previous) queryClient.setQueryData(key, { ...previous, status });
      return { previous };
    },
    onSuccess: (updated) => {
      toast.success(`Order ${updated.number} marked ${updated.status}.`);
    },
    onError: (_error, _status, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous);
      toast.error("Couldn't update order status.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
    },
  });
}
