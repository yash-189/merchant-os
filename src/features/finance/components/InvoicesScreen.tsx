"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Trash2 } from "lucide-react";
import { useState } from "react";
import { customerQueries } from "@/features/customers";
import { orderQueries } from "@/features/orders";
import { clientHttp } from "@/lib/http";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { formatMoney, moneyLabel } from "@/shared/utils/formatMoney";
import { ConfirmDialog } from "@/ui/components/feedback/ConfirmDialog";
import { type DataColumn, DataTable } from "@/ui/components/table/DataTable";
import { DataToolbar } from "@/ui/components/table/DataToolbar";
import { DateCell } from "@/ui/components/table/DateCell";
import { DotStatus, type DotTone } from "@/ui/components/table/DotStatus";
import { StatusFilterSelect } from "@/ui/components/table/StatusFilterSelect";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/primitives/select";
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

const INVOICE_FILTER_ITEMS = [
  { value: "all", label: "All statuses" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "overdue", label: "Overdue" },
];

export function InvoicesScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [deleting, setDeleting] = useState<Invoice | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const markPaid = useUpdateInvoiceStatus();
  const deleteInvoice = useDeleteInvoice();

  const { data, isPending, isError, refetch } = useInvoices({
    page,
    search: debouncedSearch.trim() || undefined,
    status: statusFilter,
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
            className="text-muted-foreground hover:text-destructive"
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
          filterSlot={
            <StatusFilterSelect
              items={INVOICE_FILTER_ITEMS}
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
            />
          }
        />

        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          getRowKey={(invoice) => invoice.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load invoices"
          emptyTitle="No invoices match your filters"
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
        description="Marks this invoice void and removes it from receivables."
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
  const customers = useQuery(
    customerQueries.list(clientHttp, { page: 1, search: "", status: "all" }),
  );
  const orders = useQuery(
    orderQueries.list(clientHttp, { page: 1, search: "", status: "all" }),
  );

  const customerItems = (customers.data?.items ?? []).map((c) => ({
    value: c.name,
    label: `${c.name} (${c.company || c.email})`,
  }));
  const orderItems = (orders.data?.items ?? []).map((o) => ({
    value: o.number,
    label: `${o.number} · ${o.customer.name}`,
  }));

  const [customerName, setCustomerName] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [amountRupees, setAmountRupees] = useState("4999");

  const activeCustomer = customerName || customerItems[0]?.value || "";
  const activeOrder = orderNumber || orderItems[0]?.value || "#1001";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Issue invoice</DialogTitle>
          <DialogDescription>
            Create an accounts receivable invoice linked to an order.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!activeCustomer) return;
            create.mutate(
              {
                customerName: activeCustomer,
                orderNumber: activeOrder,
                amountCents: Math.round((Number(amountRupees) || 1000) * 100),
              },
              {
                onSuccess: () => onOpenChange(false),
              },
            );
          }}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="inv-customer">Customer</Label>
            <Select
              items={customerItems}
              value={activeCustomer}
              onValueChange={(val) => val && setCustomerName(val)}
            >
              <SelectTrigger id="inv-customer" className="w-full">
                <SelectValue placeholder="Select customer" />
              </SelectTrigger>
              <SelectContent>
                {customerItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="inv-order">Linked order</Label>
              <Select
                items={orderItems}
                value={activeOrder}
                onValueChange={(val) => val && setOrderNumber(val)}
              >
                <SelectTrigger id="inv-order" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {orderItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="inv-amount">{moneyLabel("Amount")}</Label>
              <Input
                id="inv-amount"
                type="number"
                min="1"
                value={amountRupees}
                onChange={(e) => setAmountRupees(e.target.value)}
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
            <Button
              type="submit"
              disabled={create.isPending || !activeCustomer}
            >
              {create.isPending ? "Issuing..." : "Issue invoice"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
