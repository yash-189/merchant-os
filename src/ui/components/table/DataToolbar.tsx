"use client";

import { ArrowUpDown, Plus, Search } from "lucide-react";
import type * as React from "react";
import { Button } from "@/ui/primitives/button";

interface DataToolbarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  onAdd?: () => void;
  addLabel?: string;
  onToggleSort?: () => void;
  filterSlot?: React.ReactNode;
}

export function DataToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  onAdd,
  addLabel = "Add item",
  onToggleSort,
  filterSlot,
}: DataToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-card p-2">
      <div className="flex items-center gap-1">
        {onAdd && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onAdd}
            aria-label={addLabel}
            title={addLabel}
          >
            <Plus className="size-4" />
          </Button>
        )}

        {filterSlot}

        {onToggleSort && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggleSort}
            aria-label="Toggle sort order"
            title="Toggle sort order"
          >
            <ArrowUpDown className="size-4" />
          </Button>
        )}
      </div>

      <div className="relative w-full max-w-48">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="h-8 w-full rounded-md border border-input bg-background pr-2.5 pl-8 text-xs outline-none placeholder:text-muted-foreground focus:border-ring"
        />
      </div>
    </div>
  );
}
