import { ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface SortHeaderProps {
  label: string;
  active?: boolean;
  onSort?: () => void;
  align?: "left" | "right";
}

export function SortHeader({
  label,
  active = false,
  onSort,
  align = "left",
}: SortHeaderProps) {
  const alignment = align === "right" ? "justify-end" : "justify-start";

  if (!onSort) {
    return (
      <span
        className={cn(
          "inline-flex w-full items-center gap-1.5 font-medium text-muted-foreground text-xs",
          alignment,
        )}
      >
        {label}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onSort}
      className={cn(
        "inline-flex w-full items-center gap-1.5 font-medium text-xs transition-colors hover:text-foreground",
        active ? "text-foreground" : "text-muted-foreground",
        alignment,
      )}
    >
      <span>{label}</span>
      <ArrowUpDown className="size-3 shrink-0 opacity-75" />
    </button>
  );
}
