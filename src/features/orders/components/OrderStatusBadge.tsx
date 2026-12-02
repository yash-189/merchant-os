import { DotStatus, type DotTone } from "@/ui/components/table/DotStatus";
import type { OrderStatus } from "../types/order.types";

const STATUS_STYLE: Record<OrderStatus, { label: string; tone: DotTone }> = {
  pending: { label: "Pending", tone: "blue" },
  paid: { label: "Paid", tone: "purple" },
  shipped: { label: "Shipped", tone: "green" },
  cancelled: { label: "Cancelled", tone: "muted" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const style = STATUS_STYLE[status];
  return <DotStatus label={style.label} tone={style.tone} />;
}
