import { DotStatus } from "@/ui/components/table/DotStatus";
import type { CustomerStatus } from "../types";

export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  return status === "active" ? (
    <DotStatus label="Active" tone="green" />
  ) : (
    <DotStatus label="Inactive" tone="muted" />
  );
}
