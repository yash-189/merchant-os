import { Endpoints, type Http } from "@/lib/http";
import type {
  FinanceListParams,
  Invoice,
  InvoiceStatus,
  Payout,
  PayoutStatus,
} from "./types";

export function listInvoices(http: Http, params: FinanceListParams) {
  return http.getPage<Invoice>(Endpoints.finance.invoices, { params });
}

export function createInvoice(
  http: Http,
  input: { customerName: string; orderNumber: string; amountCents: number },
) {
  return http.post<Invoice>(Endpoints.finance.invoices, input);
}

export function updateInvoiceStatus(
  http: Http,
  id: string,
  status: InvoiceStatus,
) {
  return http.patch<Invoice>(Endpoints.finance.invoiceOne(id), { status });
}

export function deleteInvoice(http: Http, id: string) {
  return http.delete(Endpoints.finance.invoiceOne(id));
}

export function listPayouts(http: Http, params: FinanceListParams) {
  return http.getPage<Payout>(Endpoints.finance.payouts, { params });
}

export function createPayout(
  http: Http,
  input: { channel: string; destination: string; grossCents: number },
) {
  return http.post<Payout>(Endpoints.finance.payouts, input);
}

export function updatePayoutStatus(
  http: Http,
  id: string,
  status: PayoutStatus,
) {
  return http.patch<Payout>(Endpoints.finance.payoutOne(id), { status });
}
