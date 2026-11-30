"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  totalCount: number;
  itemLabel?: { one: string; other: string };
  selectedCount?: number;
  onPageChange: (page: number) => void;
}

function getVisiblePages(current: number, total: number): number[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  let start = Math.max(1, current - 2);
  const end = Math.min(total, start + 4);
  if (end - start < 4) {
    start = Math.max(1, end - 4);
  }
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

export function Pagination({
  page,
  totalPages,
  totalCount,
  itemLabel = { one: "item", other: "items" },
  selectedCount = 0,
  onPageChange,
}: PaginationProps) {
  if (totalCount === 0) return null;

  const pages = getVisiblePages(page, totalPages);
  const label = totalCount === 1 ? itemLabel.one : itemLabel.other;

  return (
    <div className="flex items-center justify-between px-1 pt-2">
      <div className="text-muted-foreground text-xs">
        {selectedCount > 0
          ? `${selectedCount} of ${totalCount} ${label} selected`
          : `${totalCount} ${label}`}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex size-7 items-center justify-center rounded-sm text-foreground/70 transition-colors hover:bg-foreground/5 disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronLeft className="size-4" />
        </button>

        {pages.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onPageChange(num)}
            aria-current={num === page ? "page" : undefined}
            className={cn(
              "inline-flex size-7 items-center justify-center rounded-sm text-xs transition-colors hover:bg-foreground/5",
              num === page && "bg-foreground/5 font-medium",
            )}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex size-7 items-center justify-center rounded-sm text-foreground/70 transition-colors hover:bg-foreground/5 disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
