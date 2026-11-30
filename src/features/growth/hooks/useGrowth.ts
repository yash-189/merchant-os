"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { workspaceKeys } from "@/features/workspace";
import { clientHttp } from "@/lib/http";
import { toast } from "@/lib/toast";
import {
  createCampaign,
  createDiscount,
  deleteCampaign,
  deleteDiscount,
  toggleDiscount,
  updateCampaignStatus,
} from "../api";
import { growthKeys, growthQueries } from "../queries";
import type { CampaignStatus, GrowthListParams } from "../types";

export function useCampaigns(params: GrowthListParams) {
  return useQuery(growthQueries.campaigns(clientHttp, params));
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      name: string;
      channel: string;
      spendCents: number;
    }) => createCampaign(clientHttp, input),
    onSuccess: (cmp) => {
      queryClient.invalidateQueries({ queryKey: growthKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`Launched ${cmp.name}.`);
    },
    onError: () => toast.error("Couldn't create campaign."),
  });
}

export function useUpdateCampaignStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: CampaignStatus }) =>
      updateCampaignStatus(clientHttp, id, status),
    onSuccess: (cmp) => {
      queryClient.invalidateQueries({ queryKey: growthKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`${cmp.name} is now ${cmp.status}.`);
    },
    onError: () => toast.error("Couldn't update campaign."),
  });
}

export function useDeleteCampaign() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteCampaign(clientHttp, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: growthKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("Campaign deleted.");
    },
    onError: () => toast.error("Couldn't delete campaign."),
  });
}

export function useDiscounts(params: GrowthListParams) {
  return useQuery(growthQueries.discounts(clientHttp, params));
}

export function useCreateDiscount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      code: string;
      description: string;
      discountLabel: string;
      usageLimit: number;
    }) => createDiscount(clientHttp, input),
    onSuccess: (discount) => {
      queryClient.invalidateQueries({ queryKey: growthKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`Created coupon ${discount.code}.`);
    },
    onError: () => toast.error("Couldn't create discount."),
  });
}

export function useToggleDiscount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => toggleDiscount(clientHttp, id),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: growthKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(
        `${updated.code} is now ${updated.status === "active" ? "active" : "disabled"}.`,
      );
    },
    onError: () => {
      toast.error("Couldn't update discount status.");
    },
  });
}

export function useDeleteDiscount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteDiscount(clientHttp, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: growthKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("Discount deleted.");
    },
    onError: () => toast.error("Couldn't delete discount."),
  });
}
