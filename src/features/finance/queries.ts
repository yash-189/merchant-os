import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { Http } from "@/lib/http";
import { listInvoices, listPayouts } from "./api";
import type { FinanceListParams } from "./types";

export const financeKeys = {
  all: ["finance"] as const,
  invoices: (params: FinanceListParams) =>
    [...financeKeys.all, "invoices", params] as const,
  payouts: (params: FinanceListParams) =>
    [...financeKeys.all, "payouts", params] as const,
};

export const financeQueries = {
  invoices: (http: Http, params: FinanceListParams) =>
    queryOptions({
      queryKey: financeKeys.invoices(params),
      queryFn: () => listInvoices(http, params),
      placeholderData: keepPreviousData,
    }),
  payouts: (http: Http, params: FinanceListParams) =>
    queryOptions({
      queryKey: financeKeys.payouts(params),
      queryFn: () => listPayouts(http, params),
      placeholderData: keepPreviousData,
    }),
};
