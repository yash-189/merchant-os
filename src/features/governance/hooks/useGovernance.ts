"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { workspaceKeys } from "@/features/workspace";
import { clientHttp } from "@/lib/http";
import { toast } from "@/lib/toast";
import { inviteTeamMember, removeTeamMember, updateTeamMember } from "../api";
import { governanceKeys, governanceQueries } from "../queries";
import type { GovernanceListParams } from "../types";

export function useTeamMembers(params: GovernanceListParams) {
  return useQuery(governanceQueries.team(clientHttp, params));
}

export function useInviteTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      name: string;
      email: string;
      role: string;
      department: string;
    }) => inviteTeamMember(clientHttp, input),
    onSuccess: (member) => {
      queryClient.invalidateQueries({ queryKey: governanceKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`Invited ${member.name}.`);
    },
    onError: () => toast.error("Couldn't invite team member."),
  });
}

export function useUpdateTeamMemberRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) =>
      updateTeamMember(clientHttp, id, { role }),
    onSuccess: (member) => {
      queryClient.invalidateQueries({ queryKey: governanceKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`Updated ${member.name} to ${member.role}.`);
    },
    onError: () => toast.error("Couldn't update role."),
  });
}

export function useActivateTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      updateTeamMember(clientHttp, id, { status: "active" }),
    onSuccess: (member) => {
      queryClient.invalidateQueries({ queryKey: governanceKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`${member.name} is now active.`);
    },
    onError: () => toast.error("Couldn't activate member."),
  });
}

export function useRemoveTeamMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => removeTeamMember(clientHttp, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: governanceKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("Team member removed.");
    },
    onError: () => toast.error("Couldn't remove member."),
  });
}

export function useAuditLogs(params: GovernanceListParams) {
  return useQuery(governanceQueries.auditLog(clientHttp, params));
}
