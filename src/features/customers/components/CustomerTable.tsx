import { PencilIcon, Trash2Icon } from "lucide-react";
import { UserAvatar } from "@/ui/components/avatar/UserAvatar";
import { type DataColumn, DataTable } from "@/ui/components/table/DataTable";
import { DateCell } from "@/ui/components/table/DateCell";
import { Button } from "@/ui/primitives/button";
import { Skeleton } from "@/ui/primitives/skeleton";
import type { Customer } from "../types";
import { CustomerStatusBadge } from "./CustomerStatusBadge";

interface CustomerTableProps {
  customers: Customer[];
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}

export function CustomerTable({
  customers,
  onEdit,
  onDelete,
}: CustomerTableProps) {
  const columns: DataColumn<Customer>[] = [
    {
      id: "name",
      header: "Customer",
      cell: (customer) => (
        <div className="flex items-center gap-2.5">
          <UserAvatar name={customer.name} seed={customer.email} />
          <div>
            <div>{customer.name}</div>
            <div className="text-muted-foreground text-xs">
              {customer.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "company",
      header: "Company",
      hiddenOnMobile: "md",
      cell: (customer) => customer.company || "—",
    },
    {
      id: "status",
      header: "Status",
      cell: (customer) => <CustomerStatusBadge status={customer.status} />,
    },
    {
      id: "added",
      header: "Added",
      hiddenOnMobile: "sm",
      cellClassName: "text-muted-foreground",
      cell: (customer) => <DateCell value={customer.createdAt} />,
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      headerClassName: "w-20",
      ignoreRowClick: true,
      cell: (customer) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${customer.name}`}
            onClick={() => onEdit(customer)}
          >
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${customer.name}`}
            onClick={() => onDelete(customer)}
          >
            <Trash2Icon />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={customers}
      getRowKey={(customer) => customer.id}
      onRowClick={onEdit}
    />
  );
}

export function CustomerTableSkeleton({ rows = 5 }: { rows?: number }) {
  const slots = Array.from({ length: rows }, (_, idx) => `skeleton-${idx}`);
  return (
    <div className="space-y-2 rounded-md border p-4">
      {slots.map((slotKey) => (
        <Skeleton key={slotKey} className="h-10 w-full" />
      ))}
    </div>
  );
}
