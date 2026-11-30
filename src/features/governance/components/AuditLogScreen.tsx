"use client";

import { useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { type DataColumn, DataTable } from "@/ui/components/table/DataTable";
import { DataToolbar } from "@/ui/components/table/DataToolbar";
import { DateCell } from "@/ui/components/table/DateCell";
import { DotStatus, type DotTone } from "@/ui/components/table/DotStatus";
import { useAuditLogs } from "../hooks/useGovernance";
import type { AuditEntry, AuditSeverity } from "../types";

const SEVERITY_STYLE: Record<AuditSeverity, { label: string; tone: DotTone }> =
  {
    info: { label: "Info", tone: "blue" },
    warning: { label: "Warning", tone: "amber" },
    critical: { label: "Critical", tone: "purple" },
  };

export function AuditLogScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250);

  const { data, isPending, isError, refetch } = useAuditLogs({
    page,
    search: debouncedSearch.trim() || undefined,
  });

  const columns: DataColumn<AuditEntry>[] = [
    { id: "actor", header: "Actor", cell: (entry) => entry.actor },
    { id: "action", header: "Action", cell: (entry) => entry.action },
    {
      id: "resource",
      header: "Resource",
      cellClassName: "font-mono text-muted-foreground",
      cell: (entry) => entry.resource,
    },
    {
      id: "ipAddress",
      header: "IP Address",
      hiddenOnMobile: "md",
      cellClassName: "font-mono text-muted-foreground",
      cell: (entry) => entry.ipAddress,
    },
    {
      id: "timestamp",
      header: "Date",
      hiddenOnMobile: "sm",
      cell: (entry) => <DateCell value={entry.timestamp} />,
    },
    {
      id: "severity",
      header: "Severity",
      cell: (entry) => {
        const style = SEVERITY_STYLE[entry.severity];
        return <DotStatus label={style.label} tone={style.tone} />;
      },
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-semibold text-sm tracking-tight">Audit Log</h1>

      <div className="flex flex-col gap-3">
        <DataToolbar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search actor or event..."
        />

        <DataTable
          columns={columns}
          rows={data?.items ?? []}
          getRowKey={(entry) => entry.id}
          isPending={isPending}
          isError={isError}
          onRetry={() => refetch()}
          errorTitle="Couldn't load audit log"
          emptyTitle="No audit events found"
          pagination={
            data
              ? {
                  page: data.page,
                  totalPages: data.totalPages,
                  totalCount: data.totalCount,
                  itemLabel: { one: "event", other: "events" },
                  onPageChange: setPage,
                }
              : undefined
          }
        />
      </div>
    </div>
  );
}
