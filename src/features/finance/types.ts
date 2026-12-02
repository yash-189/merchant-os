export type InvoiceStatus = "paid" | "pending" | "overdue";
export type PayoutStatus = "settled" | "processing" | "scheduled";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  orderNumber: string;
  issuedAt: string;
  dueDate: string;
  amountCents: number;
  status: InvoiceStatus;
}

export interface Payout {
  id: string;
  batchNumber: string;
  channel: string;
  destination: string;
  grossCents: number;
  feesCents: number;
  netCents: number;
  settledAt: string;
  status: PayoutStatus;
}

export interface FinanceListParams {
  page: number;
  search?: string;
  status?: string;
}
