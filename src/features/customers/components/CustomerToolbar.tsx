"use client";

import { ListFilter } from "lucide-react";
import { useEffect, useState } from "react";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { DataToolbar } from "@/ui/components/table/DataToolbar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/primitives/select";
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
        <Select
          items={STATUS_OPTIONS}
          value={filters.status}
          onValueChange={(status) => {
            if (status) onChange({ status });
          }}
        >
          <SelectTrigger
            aria-label="Filter by status"
            className="h-8 gap-1.5 border-transparent bg-transparent px-2 text-xs shadow-none hover:bg-foreground/5"
          >
            <ListFilter className="size-3.5 text-foreground/70" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
    />
  );
}
