"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { workspaceKeys } from "@/features/workspace";
import { clientHttp } from "@/lib/http";
import { toast } from "@/lib/toast";
import {
  createInvoice,
  deleteInvoice,
  updateInvoiceStatus,
  updatePayoutStatus,
} from "../api";
import { financeKeys, financeQueries } from "../queries";
import type { FinanceListParams, InvoiceStatus, PayoutStatus } from "../types";

export function useInvoices(params: FinanceListParams) {
  return useQuery(financeQueries.invoices(clientHttp, params));
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      customerName: string;
      orderNumber: string;
      amountCents: number;
    }) => createInvoice(clientHttp, input),
    onSuccess: (inv) => {
      queryClient.invalidateQueries({ queryKey: financeKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`Issued ${inv.invoiceNumber}.`);
    },
    onError: () => toast.error("Couldn't create invoice."),
  });
}

export function useUpdateInvoiceStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: InvoiceStatus }) =>
      updateInvoiceStatus(clientHttp, id, status),
    onSuccess: (inv) => {
      queryClient.invalidateQueries({ queryKey: financeKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`${inv.invoiceNumber} marked ${inv.status}.`);
    },
    onError: () => toast.error("Couldn't update invoice."),
  });
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteInvoice(clientHttp, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: financeKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("Invoice voided.");
    },
    onError: () => toast.error("Couldn't void invoice."),
  });
}

export function usePayouts(params: FinanceListParams) {
  return useQuery(financeQueries.payouts(clientHttp, params));
}

export function useUpdatePayoutStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: PayoutStatus }) =>
      updatePayoutStatus(clientHttp, id, status),
    onSuccess: (payout) => {
      queryClient.invalidateQueries({ queryKey: financeKeys.all });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success(`${payout.batchNumber} marked ${payout.status}.`);
    },
    onError: () => toast.error("Couldn't update payout."),
  });
}
