"use client";

import {
  ArrowLeftIcon,
  Check,
  Clock,
  Copy,
  CreditCard,
  MapPin,
  Package,
  Printer,
  Trash2,
  Truck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Routes } from "@/lib/routes";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { DEFAULT_WAREHOUSE } from "@/shared/constants/commerce";
import { formatDate } from "@/shared/utils/formatDate";
import { formatMoney } from "@/shared/utils/formatMoney";
import { UserAvatar } from "@/ui/components/avatar/UserAvatar";
import { ConfirmDialog } from "@/ui/components/feedback/ConfirmDialog";
import { ErrorState } from "@/ui/components/feedback/ErrorState";
import { DotStatus, type DotTone } from "@/ui/components/table/DotStatus";
import { Button } from "@/ui/primitives/button";
import { Input } from "@/ui/primitives/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/primitives/select";
import { Skeleton } from "@/ui/primitives/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/primitives/table";
import { ORDER_STATUSES } from "../constants";
import { useOrder } from "../hooks/useOrder";
import { useOrderPayments } from "../hooks/useOrderPayments";
import { useDeleteOrder } from "../hooks/useOrders";
import { useUpdateOrderStatus } from "../hooks/useUpdateOrderStatus";
import type { OrderStatus } from "../types/order.types";

const STATUS_ITEMS = ORDER_STATUSES.map((status) => ({
  value: status,
  label: status[0].toUpperCase() + status.slice(1),
}));

const PAYMENT_BADGE: Record<OrderStatus, { label: string; tone: DotTone }> = {
  pending: { label: "Unpaid", tone: "amber" },
  paid: { label: "Paid", tone: "green" },
  shipped: { label: "Paid", tone: "green" },
  cancelled: { label: "Refunded", tone: "muted" },
};

const FULFILLMENT_BADGE: Record<OrderStatus, { label: string; tone: DotTone }> =
  {
    pending: { label: "Unfulfilled", tone: "muted" },
    paid: { label: "Unfulfilled", tone: "amber" },
    shipped: { label: "Shipped", tone: "green" },
    cancelled: { label: "Cancelled", tone: "muted" },
  };

function getNextAction(status: OrderStatus): {
  label: string;
  next: OrderStatus;
} | null {
  if (status === "pending") return { label: "Capture Payment", next: "paid" };
  if (status === "paid") return { label: "Fulfill & Ship", next: "shipped" };
  return null;
}

export function OrderDetailScreen({ id }: { id: string }) {
  const router = useRouter();
  const order = useOrder(id);
  const updateStatus = useUpdateOrderStatus(id);
  const deleteOrder = useDeleteOrder();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [noteInput, setNoteInput] = useState("");
  const [notes, setNotes] = useState<string[]>([]);

  if (order.isPending) return <Skeleton className="h-96 w-full rounded-xl" />;
  if (order.isError) {
    return (
      <ErrorState
        title="Couldn't load this order"
        onRetry={() => order.refetch()}
      />
    );
  }

  const { data } = order;
  const lineItems = data.items ?? [];
  const paymentBadge = PAYMENT_BADGE[data.status];
  const fulfillmentBadge = FULFILLMENT_BADGE[data.status];
  const nextAction = getNextAction(data.status);
  const processingFeeCents = Math.round(data.total * 0.029) + 30;
  const netPayoutCents = Math.max(data.total - processingFeeCents, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={Routes.orders}
            className="inline-flex items-center gap-1 text-muted-foreground text-xs hover:text-foreground"
          >
            <ArrowLeftIcon className="size-3.5" />
            <span>Orders</span>
          </Link>
          <span className="text-muted-foreground">/</span>
          <h1 className="font-semibold text-sm tracking-tight">
            Order {data.number}
          </h1>
          <span className="text-muted-foreground text-xs">
            · {formatDate(data.createdAt)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {nextAction && (
            <Button
              type="button"
              className="text-xs"
              disabled={updateStatus.isPending}
              onClick={() => updateStatus.mutate(nextAction.next)}
            >
              {nextAction.label}
            </Button>
          )}

          <Select
            items={STATUS_ITEMS}
            value={data.status}
            onValueChange={(status) => status && updateStatus.mutate(status)}
          >
            <SelectTrigger
              aria-label="Change status"
              className="h-8 w-32 text-xs"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Print receipt"
            title="Print receipt"
            onClick={() => window.print()}
          >
            <Printer className="size-3.5" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={`Delete order ${data.number}`}
            title="Delete order"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 divide-y divide-border rounded-2xl border border-border bg-card sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <SummaryCell
          label="Order Total"
          value={formatMoney(data.total)}
          strong
        />
        <SummaryCell
          label="Payment"
          value={
            <DotStatus label={paymentBadge.label} tone={paymentBadge.tone} />
          }
        />
        <SummaryCell
          label="Fulfillment"
          value={
            <DotStatus
              label={fulfillmentBadge.label}
              tone={fulfillmentBadge.tone}
            />
          }
        />
        <SummaryCell
          label="Warehouse"
          value={data.fulfillment?.warehouse ?? DEFAULT_WAREHOUSE}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_320px]">
        <div className="divide-y divide-border rounded-2xl border border-border bg-card">
          <section className="flex flex-col gap-4 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm">Line Items</h2>
              <Link
                href={Routes.products}
                className="text-muted-foreground text-xs underline-offset-4 hover:text-foreground hover:underline"
              >
                View catalog
              </Link>
            </div>

            <Table>
              <TableHeader className="border-border border-b bg-muted/35">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="h-9 font-medium text-muted-foreground text-xs">
                    SKU
                  </TableHead>
                  <TableHead className="h-9 font-medium text-muted-foreground text-xs">
                    Product
                  </TableHead>
                  <TableHead className="h-9 text-right font-medium text-muted-foreground text-xs">
                    Qty
                  </TableHead>
                  <TableHead className="h-9 text-right font-medium text-muted-foreground text-xs">
                    Price
                  </TableHead>
                  <TableHead className="h-9 text-right font-medium text-muted-foreground text-xs">
                    Amount
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lineItems.map((item) => (
                  <TableRow
                    key={item.sku}
                    className="border-border/60 border-b"
                  >
                    <TableCell className="font-mono text-muted-foreground text-xs leading-4.5">
                      {item.sku}
                    </TableCell>
                    <TableCell className="text-xs leading-4.5">
                      {item.name}
                    </TableCell>
                    <TableCell className="text-right text-xs tabular-nums leading-4.5">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-right text-xs tabular-nums leading-4.5">
                      {formatMoney(item.unitPriceCents)}
                    </TableCell>
                    <TableCell className="text-right text-xs tabular-nums leading-4.5">
                      {formatMoney(item.lineTotalCents)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="ml-auto flex w-full max-w-xs flex-col gap-1.5 pt-1 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatMoney(data.subtotalCents ?? data.total)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {data.shippingCents
                    ? formatMoney(data.shippingCents)
                    : "Free"}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Estimated tax</span>
                <span className="tabular-nums">
                  {formatMoney(data.taxCents ?? 0)}
                </span>
              </div>
              <div className="flex justify-between border-border border-t pt-2 font-semibold text-sm">
                <span>Total</span>
                <span className="tabular-nums">{formatMoney(data.total)}</span>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-3 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="size-4 text-muted-foreground" />
                <h2 className="font-semibold text-sm">Payment & Fees</h2>
              </div>
              <DotStatus label={paymentBadge.label} tone={paymentBadge.tone} />
            </div>

            <OrderPayments orderId={id} />

            <div className="grid grid-cols-3 gap-3 rounded-lg bg-surface-card p-3 text-xs">
              <div>
                <p className="text-muted-foreground">Gross</p>
                <p className="font-medium tabular-nums">
                  {formatMoney(data.total)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Processing fee</p>
                <p className="text-muted-foreground tabular-nums">
                  -{formatMoney(processingFeeCents)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground">Net payout</p>
                <p className="font-semibold tabular-nums">
                  {formatMoney(netPayoutCents)}
                </p>
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-sm">Customer</h2>
              <Link
                href={Routes.customers}
                className="text-muted-foreground text-xs underline-offset-4 hover:text-foreground hover:underline"
              >
                Directory
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <UserAvatar
                name={data.customer.name}
                seed={data.customer.email || data.customer.id}
                className="size-8"
              />
              <div className="min-w-0">
                <p className="truncate font-medium text-xs">
                  {data.customer.name}
                </p>
                <p className="truncate text-muted-foreground text-xs">
                  {data.customer.email || "No email on file"}
                </p>
                {data.customer.company && (
                  <p className="truncate text-muted-foreground text-xs">
                    {data.customer.company}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center gap-2">
              <Truck className="size-4 text-muted-foreground" />
              <h2 className="font-semibold text-sm">Fulfillment & Shipping</h2>
            </div>

            {data.fulfillment && (
              <div className="space-y-1.5 text-xs">
                <p className="text-muted-foreground">
                  Carrier:{" "}
                  <span className="text-foreground">
                    {data.fulfillment.carrier}
                  </span>
                </p>
                <div className="flex items-center justify-between gap-2 text-muted-foreground">
                  <span>
                    Tracking:{" "}
                    <span className="font-mono text-foreground">
                      {data.fulfillment.trackingNumber}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(
                        data.fulfillment?.trackingNumber ?? "",
                      );
                      toast.success("Tracking number copied.");
                    }}
                    aria-label="Copy tracking number"
                    className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    <Copy className="size-3" />
                  </button>
                </div>
              </div>
            )}

            {data.shippingAddress && (
              <div className="mt-3 flex items-start gap-2 border-border border-t pt-3 text-muted-foreground text-xs">
                <MapPin className="mt-0.5 size-3.5 shrink-0" />
                <div>
                  <p className="text-foreground">
                    {data.shippingAddress.line1}
                  </p>
                  <p>
                    {data.shippingAddress.city}, {data.shippingAddress.state}{" "}
                    {data.shippingAddress.postalCode}
                  </p>
                  <p>{data.shippingAddress.country}</p>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <h2 className="mb-3 font-semibold text-sm">Order Lifecycle</h2>
            <OrderTimeline status={data.status} createdAt={data.createdAt} />

            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!noteInput.trim()) return;
                setNotes((prev) => [noteInput.trim(), ...prev]);
                setNoteInput("");
                toast.success("Internal note added.");
              }}
              className="mt-3 flex gap-1.5 border-border border-t pt-3"
            >
              <Input
                value={noteInput}
                onChange={(event) => setNoteInput(event.target.value)}
                placeholder="Add internal note..."
                className="h-8 text-xs"
              />
              <Button type="submit" variant="outline" className="text-xs">
                Save
              </Button>
            </form>

            {notes.length > 0 && (
              <ul className="mt-2 space-y-1 text-muted-foreground text-xs">
                {notes.map((note) => (
                  <li key={note} className="rounded bg-surface-card px-2 py-1">
                    {note}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete order ${data.number}?`}
        description="Removes this order permanently from MerchantOS."
        isPending={deleteOrder.isPending}
        onConfirm={() => {
          deleteOrder.mutate(data.id, {
            onSuccess: () => router.push(Routes.orders),
          });
        }}
      />
    </div>
  );
}

function SummaryCell({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: React.ReactNode;
  strong?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 px-4 py-3">
      <span className="text-muted-foreground text-xs">{label}</span>
      <div
        className={cn(
          "text-xs",
          strong && "font-semibold text-sm tabular-nums",
        )}
      >
        {value}
      </div>
    </div>
  );
}

interface TimelineStep {
  label: string;
  detail: string;
  done: boolean;
  icon: typeof Check;
  tone: string;
}

function getPaymentStep(status: OrderStatus): TimelineStep {
  if (status === "cancelled") {
    return {
      label: "Order cancelled",
      detail: "Refunded / voided",
      done: true,
      icon: XCircle,
      tone: "bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300",
    };
  }
  if (status === "paid" || status === "shipped") {
    return {
      label: "Payment captured",
      detail: "Verified",
      done: true,
      icon: CreditCard,
      tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300",
    };
  }
  return {
    label: "Payment pending",
    detail: "Awaiting settlement",
    done: false,
    icon: Clock,
    tone: "bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300",
  };
}

function getFulfillmentStep(status: OrderStatus): TimelineStep {
  if (status === "shipped") {
    return {
      label: "Dispatched from warehouse",
      detail: "In transit to customer",
      done: true,
      icon: Truck,
      tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300",
    };
  }
  if (status === "cancelled") {
    return {
      label: "Fulfillment skipped",
      detail: "Order closed",
      done: false,
      icon: Package,
      tone: "bg-muted text-muted-foreground",
    };
  }
  return {
    label: "Dispatched from warehouse",
    detail: "Pending fulfillment",
    done: false,
    icon: Package,
    tone: "bg-muted text-muted-foreground",
  };
}

function OrderTimeline({
  status,
  createdAt,
}: {
  status: OrderStatus;
  createdAt: string;
}) {
  const steps: TimelineStep[] = [
    {
      label: "Order placed",
      detail: formatDate(createdAt),
      done: true,
      icon: Check,
      tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
    getPaymentStep(status),
    getFulfillmentStep(status),
  ];

  return (
    <div>
      {steps.map((step, index) => {
        const Icon = step.icon;
        const isLast = index === steps.length - 1;
        return (
          <div
            key={step.label}
            className="relative flex items-start gap-2.5 pb-4 text-xs last:pb-0"
          >
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-6 bottom-0 left-3 w-px -translate-x-1/2",
                  step.done
                    ? "bg-emerald-200 dark:bg-emerald-900"
                    : "bg-border",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full",
                step.tone,
              )}
            >
              <Icon className="size-3" />
            </span>
            <div className="min-w-0 pt-0.5">
              <p
                className={cn(
                  "leading-4",
                  step.done ? "font-medium" : "text-muted-foreground",
                )}
              >
                {step.label}
              </p>
              <p className="text-[11px] text-muted-foreground leading-4">
                {step.detail}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function OrderPayments({ orderId }: { orderId: string }) {
  const payments = useOrderPayments(orderId);

  if (payments.isPending) return <Skeleton className="h-12 w-full" />;
  if (payments.isError) {
    return (
      <ErrorState
        title="Couldn't load payments"
        onRetry={() => payments.refetch()}
      />
    );
  }
  if (payments.data.length === 0) {
    return (
      <p className="text-muted-foreground text-xs">
        No captured payments recorded yet.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {payments.data.map((payment) => (
        <li
          key={payment.id}
          className="flex justify-between py-2 text-xs leading-4.5"
        >
          <span>
            {payment.method === "card" ? "Card" : "Bank transfer"} ·{" "}
            {formatDate(payment.createdAt)}
          </span>
          <span className="tabular-nums">{formatMoney(payment.amount)}</span>
        </li>
      ))}
    </ul>
  );
}
