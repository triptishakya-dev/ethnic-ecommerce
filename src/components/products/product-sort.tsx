"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SORT_OPTIONS, type SortValue } from "@/lib/constants";

interface ProductSortProps {
  value: SortValue;
  onChange: (value: SortValue) => void;
}

export function ProductSort({ value, onChange }: ProductSortProps) {
  return (
    <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:flex-none">
      <span className="hidden text-sm text-muted-ink sm:inline" id="sort-label">
        Sort by
      </span>
      <Select value={value} onValueChange={(v) => onChange(v as SortValue)}>
        <SelectTrigger
          aria-labelledby="sort-label"
          aria-label="Sort products"
          className="h-11 w-full min-w-0 rounded-none border-line bg-white text-sm shadow-none sm:w-auto sm:min-w-[11.5rem]"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          {SORT_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
