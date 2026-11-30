"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clientHttp } from "@/lib/http";
import { toast } from "@/lib/toast";
import { markAllNotificationsRead, markNotificationRead } from "../api";
import { workspaceKeys, workspaceQueries } from "../queries";

export function useWorkspaceFeed() {
  return useQuery(workspaceQueries.feed(clientHttp));
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => markNotificationRead(clientHttp, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => markAllNotificationsRead(clientHttp),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("All notifications marked as read.");
    },
  });
}
