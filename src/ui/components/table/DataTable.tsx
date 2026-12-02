"use client";

import type * as React from "react";
import { cn } from "@/lib/utils";
import { shouldIgnoreRowClick } from "@/shared/utils/rowClick";
import { EmptyState } from "@/ui/components/feedback/EmptyState";
import { ErrorState } from "@/ui/components/feedback/ErrorState";
import { Pagination } from "@/ui/components/navigation/Pagination";
import { Skeleton } from "@/ui/primitives/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/primitives/table";
import { SortHeader } from "./SortHeader";
import { TableCheckbox } from "./TableCheckbox";

export interface DataColumn<T> {
  id: string;
  header?: React.ReactNode;
  align?: "left" | "right";
  sortActive?: boolean;
  onSort?: () => void;
  hiddenOnMobile?: "sm" | "md";
  headerClassName?: string;
  cellClassName?: string;
  ignoreRowClick?: boolean;
  cell: (row: T) => React.ReactNode;
}

export interface TableSelection<T> {
  selectedIds: Record<string, boolean>;
  onToggleAll: (checked: boolean) => void;
  onToggleRow: (row: T) => void;
  getRowLabel: (row: T) => string;
  allLabel?: string;
}

export interface TablePaginationConfig {
  page: number;
  totalPages: number;
  totalCount: number;
  itemLabel: { one: string; other: string };
  onPageChange: (page: number) => void;
}

interface DataTableProps<T> {
  columns: DataColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  isPending?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  errorTitle?: string;
  emptyTitle?: string;
  skeletonClassName?: string;
  onRowClick?: (row: T) => void;
  selection?: TableSelection<T>;
  pagination?: TablePaginationConfig;
}

function hiddenClass(breakpoint?: "sm" | "md") {
  if (breakpoint === "sm") return "hidden sm:table-cell";
  if (breakpoint === "md") return "hidden md:table-cell";
  return "";
}

function renderColumnHeader<T>(column: DataColumn<T>) {
  if (typeof column.header === "string") {
    return (
      <SortHeader
        label={column.header}
        align={column.align}
        active={column.sortActive}
        onSort={column.onSort}
      />
    );
  }
  return column.header;
}

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  isPending,
  isError,
  onRetry,
  errorTitle = "Couldn't load records",
  emptyTitle = "No records found",
  skeletonClassName = "h-72 w-full rounded-xl",
  onRowClick,
  selection,
  pagination,
}: DataTableProps<T>) {
  if (isPending) {
    return <Skeleton className={skeletonClassName} />;
  }

  if (isError) {
    return <ErrorState title={errorTitle} onRetry={onRetry} />;
  }

  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} />;
  }

  const allSelected =
    Boolean(selection) &&
    rows.length > 0 &&
    rows.every((row) => Boolean(selection?.selectedIds[getRowKey(row)]));

  const selectedCount = selection
    ? rows.filter((row) => Boolean(selection.selectedIds[getRowKey(row)]))
        .length
    : undefined;

  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="border-border border-b bg-muted/50">
            <TableRow className="hover:bg-transparent">
              {selection && (
                <TableHead className="h-10 w-10">
                  <TableCheckbox
                    checked={allSelected}
                    onChange={selection.onToggleAll}
                    ariaLabel={selection.allLabel ?? "Select all rows"}
                  />
                </TableHead>
              )}
              {columns.map((column) => (
                <TableHead
                  key={column.id}
                  className={cn(
                    "h-10",
                    hiddenClass(column.hiddenOnMobile),
                    column.align === "right" && "text-right",
                    column.headerClassName,
                  )}
                >
                  {renderColumnHeader(column)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const key = getRowKey(row);
              const isSelected = Boolean(selection?.selectedIds[key]);
              return (
                <TableRow
                  key={key}
                  data-state={isSelected ? "selected" : undefined}
                  onClick={
                    onRowClick
                      ? (event) => {
                          if (shouldIgnoreRowClick(event.target)) return;
                          onRowClick(row);
                        }
                      : undefined
                  }
                  className={cn(
                    "h-11 border-border/60 border-b hover:bg-muted/40",
                    onRowClick && "cursor-pointer",
                    isSelected && "bg-foreground/3",
                  )}
                >
                  {selection && (
                    <TableCell data-row-ignore>
                      <TableCheckbox
                        checked={isSelected}
                        onChange={() => selection.onToggleRow(row)}
                        ariaLabel={selection.getRowLabel(row)}
                      />
                    </TableCell>
                  )}
                  {columns.map((column) => (
                    <TableCell
                      key={column.id}
                      data-row-ignore={column.ignoreRowClick ? "" : undefined}
                      className={cn(
                        "text-xs leading-4.5",
                        hiddenClass(column.hiddenOnMobile),
                        column.align === "right" && "text-right tabular-nums",
                        column.cellClassName,
                      )}
                    >
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {pagination && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          totalCount={pagination.totalCount}
          selectedCount={selectedCount}
          itemLabel={pagination.itemLabel}
          onPageChange={pagination.onPageChange}
        />
      )}
    </>
  );
}
