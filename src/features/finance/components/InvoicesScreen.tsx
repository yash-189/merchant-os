"use client";

import { CheckCircle2, Trash2 } from "lucide-react";
import { useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { formatMoney, moneyLabel } from "@/shared/utils/formatMoney";
import { ConfirmDialog } from "@/ui/components/feedback/ConfirmDialog";
import { type DataColumn, DataTable } from "@/ui/components/table/DataTable";
import { DataToolbar } from "@/ui/components/table/DataToolbar";
import { DateCell } from "@/ui/components/table/DateCell";
import { DotStatus, type DotTone } from "@/ui/components/table/DotStatus";
import { Button } from "@/ui/primitives/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/primitives/dialog";
import { Input } from "@/ui/primitives/input";
import { Label } from "@/ui/primitives/label";
import {
  useCreateInvoice,
  useDeleteInvoice,
  useInvoices,
  useUpdateInvoiceStatus,
} from "../hooks/useFinance";
import type { Invoice, InvoiceStatus } from "../types";

const INVOICE_STATUS: Record<InvoiceStatus, { label: string; tone: DotTone }> =
  {
    paid: { label: "Paid", tone: "green" },
    pending: { label: "Pending", tone: "blue" },
    overdue: { label: "Overdue", tone: "amber" },
  };

export function InvoicesScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [deleting, setDeleting] = useState<Invoice | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const markPaid = useUpdateInvoiceStatus();
  const deleteInvoice = useDeleteInvoice();

  const { data, isPending, isError, refetch } = useInvoices({
    page,
    search: debouncedSearch.trim() || undefined,
  });

  const columns: DataColumn<Invoice>[] = [
    {
      id: "invoiceNumber",
      header: "Invoice #",
      cell: (invoice) => invoice.invoiceNumber,
    },
    {
      id: "customerName",
      header: "Customer",
      cell: (invoice) => invoice.customerName,
    },
    {
      id: "orderNumber",
      header: "Order",
      cellClassName: "text-muted-foreground",
      cell: (invoice) => invoice.orderNumber,
    },
    {
      id: "dueDate",
      header: "Due Date",
      hiddenOnMobile: "sm",
      cell: (invoice) => <DateCell value={invoice.dueDate} />,
    },
    {
      id: "status",
      header: "Status",
      cell: (invoice) => {
        const status = INVOICE_STATUS[invoice.status];
        return <DotStatus label={status.label} tone={status.tone} />;
      },
    },
    {
      id: "amountCents",
      header: "Amount",
      align: "right",
      cell: (invoice) => formatMoney(invoice.amountCents),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (invoice) => (
        <div className="flex justify-end gap-1">
          {invoice.status !== "paid" && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={markPaid.isPending}
              onClick={() =>
                markPaid.mutate({ id: invoice.id, status: "paid" })
              }
            >
              <CheckCircle2 className="size-3.5" />
              <span>Mark paid</span>
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Void ${invoice.invoiceNumber}`}
            onClick={() => setDeleting(invoice)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-semibold text-sm tracking-tight">Invoices</h1>

      <div className="flex flex-col gap-3">
        <DataToolbar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search invoice or customer..."
          onAdd={() => setCreateOpen(true)}
          addLabel="New invoice"
        />

        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          getRowKey={(invoice) => invoice.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load invoices"
          emptyTitle="No invoices found"
          pagination={
            data
              ? {
                  page: data.page,
                  totalPages: data.totalPages,
                  totalCount: data.totalCount,
                  itemLabel: { one: "invoice", other: "invoices" },
                  onPageChange: setPage,
                }
              : undefined
          }
        />
      </div>

      <CreateInvoiceDialog open={createOpen} onOpenChange={setCreateOpen} />
      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Void ${deleting?.invoiceNumber ?? ""}?`}
        description="Removes this invoice from the finance ledger."
        confirmLabel="Void invoice"
        isPending={deleteInvoice.isPending}
        onConfirm={() => {
          if (!deleting) return;
          deleteInvoice.mutate(deleting.id, {
            onSuccess: () => setDeleting(null),
          });
        }}
      />
    </div>
  );
}

function CreateInvoiceDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const create = useCreateInvoice();
  const [customerName, setCustomerName] = useState("");
  const [orderNumber, setOrderNumber] = useState("#1001");
  const [amountDollars, setAmountDollars] = useState("249");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Issue invoice</DialogTitle>
          <DialogDescription>
            Create a customer invoice linked to an order.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            create.mutate(
              {
                customerName,
                orderNumber,
                amountCents: Math.round((Number(amountDollars) || 50) * 100),
              },
              {
                onSuccess: () => {
                  setCustomerName("");
                  onOpenChange(false);
                },
              },
            );
          }}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="inv-customer">Customer name</Label>
            <Input
              id="inv-customer"
              placeholder="Ava Thompson"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="inv-order">Order #</Label>
              <Input
                id="inv-order"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="inv-amount">{moneyLabel("Amount")}</Label>
              <Input
                id="inv-amount"
                type="number"
                min="1"
                value={amountDollars}
                onChange={(e) => setAmountDollars(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Issuing..." : "Issue invoice"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
