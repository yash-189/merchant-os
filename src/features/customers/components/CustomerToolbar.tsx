"use client";

import { useEffect, useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { DataToolbar } from "@/ui/components/table/DataToolbar";
import { StatusFilterSelect } from "@/ui/components/table/StatusFilterSelect";
import { SEARCH_DEBOUNCE_MS } from "../constants";
import type { CustomerFilters, CustomerStatusFilter } from "../types";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
] satisfies { value: CustomerStatusFilter; label: string }[];

interface CustomerToolbarProps {
  filters: CustomerFilters;
  onChange: (changes: Partial<CustomerFilters>) => void;
  onAdd?: () => void;
}

export function CustomerToolbar({
  filters,
  onChange,
  onAdd,
}: CustomerToolbarProps) {
  const [search, setSearch] = useState(filters.search);
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      onChange({ search: debouncedSearch });
    }
  }, [debouncedSearch, filters.search, onChange]);

  return (
    <DataToolbar
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search customers..."
      onAdd={onAdd}
      addLabel="Add customer"
      filterSlot={
        <StatusFilterSelect
          items={STATUS_OPTIONS}
          value={filters.status}
          onChange={(status) =>
            onChange({ status: status as CustomerStatusFilter })
          }
        />
      }
    />
  );
}
