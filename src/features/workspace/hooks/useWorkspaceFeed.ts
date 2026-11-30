"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clientHttp } from "@/lib/http";
import { toast } from "@/lib/toast";
import {
  markAllNotificationsRead,
  markNotificationRead,
  updateWorkspaceSettings,
} from "../api";
import { workspaceKeys, workspaceQueries } from "../queries";
import type { WorkspaceSettings } from "../types";

export function useWorkspaceFeed() {
  return useQuery(workspaceQueries.feed(clientHttp));
}

export function useWorkspaceSettings() {
  return useQuery(workspaceQueries.settings(clientHttp));
}

export function useUpdateWorkspaceSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<WorkspaceSettings>) =>
      updateWorkspaceSettings(clientHttp, input),
    onSuccess: (saved) => {
      queryClient.setQueryData(workspaceKeys.settings(), saved);
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("Workspace settings saved.");
    },
    onError: () => toast.error("Couldn't save settings."),
  });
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
