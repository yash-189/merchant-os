"use client";

import { ListFilter } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/primitives/select";

export interface StatusOption {
  value: string;
  label: string;
}

export function StatusFilterSelect({
  items,
  value,
  onChange,
  ariaLabel = "Filter by status",
}: {
  items: StatusOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
}) {
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(next) => next && onChange(next)}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className="h-8 gap-1.5 border-transparent bg-transparent px-2 text-xs shadow-none hover:bg-foreground/5"
      >
        <ListFilter className="size-3.5 text-foreground/70" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

