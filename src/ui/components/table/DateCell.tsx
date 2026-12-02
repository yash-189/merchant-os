import { Calendar } from "lucide-react";
import { formatDate } from "@/shared/utils/formatDate";

export function DateCell({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Calendar className="size-3.5 text-muted-foreground" />
      <span>{formatDate(value)}</span>
    </span>
  );
}
