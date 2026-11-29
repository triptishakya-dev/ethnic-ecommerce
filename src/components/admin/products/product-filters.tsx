"use client";

import { FilterX } from "lucide-react";
import { SearchInput } from "@/components/admin/common/search-input";
import { adminField } from "@/components/admin/common/form-controls";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export interface ProductFilterState {
  q: string;
  category: string;
  collection: string;
  stock: "all" | "in-stock" | "low-stock" | "out-of-stock";
  status: "all" | "active" | "inactive";
  min: string;
  max: string;
}

export const defaultProductFilters: ProductFilterState = {
  q: "",
  category: "all",
  collection: "all",
  stock: "all",
  status: "all",
  min: "",
  max: "",
};

interface Props {
  value: ProductFilterState;
  onChange: (next: ProductFilterState) => void;
  categories: { value: string; label: string }[];
  collections: { value: string; label: string }[];
  resultCount: number;
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="h-10 w-full bg-white sm:w-auto sm:min-w-[9.5rem]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ProductFilters({ value, onChange, categories, collections, resultCount }: Props) {
  const set = <K extends keyof ProductFilterState>(k: K, v: ProductFilterState[K]) => onChange({ ...value, [k]: v });
  const dirty = JSON.stringify(value) !== JSON.stringify(defaultProductFilters);

  return (
    <div className="space-y-3 border-b border-border p-4 sm:p-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <SearchInput value={value.q} onChange={(q) => set("q", q)} placeholder="Search by name, SKU or tag…" label="Search products" className="xl:max-w-sm xl:flex-1" />
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <FilterSelect label="Category" value={value.category} onChange={(v) => set("category", v)} options={[{ value: "all", label: "All categories" }, ...categories]} />
          <FilterSelect label="Collection" value={value.collection} onChange={(v) => set("collection", v)} options={[{ value: "all", label: "All collections" }, ...collections]} />
          <FilterSelect
            label="Stock status"
            value={value.stock}
            onChange={(v) => set("stock", v as ProductFilterState["stock"])}
            options={[
              { value: "all", label: "Any stock" },
              { value: "in-stock", label: "In stock" },
              { value: "low-stock", label: "Low stock" },
              { value: "out-of-stock", label: "Out of stock" },
            ]}
          />
          <FilterSelect
            label="Active status"
            value={value.status}
            onChange={(v) => set("status", v as ProductFilterState["status"])}
            options={[
              { value: "all", label: "Active & inactive" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Price</span>
          <div className="relative">
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">₹</span>
            <input type="number" inputMode="numeric" min={0} value={value.min} onChange={(e) => set("min", e.target.value)} placeholder="Min" aria-label="Minimum price" className={`${adminField} w-24 pl-6`} />
          </div>
          <span className="text-xs text-muted-foreground">to</span>
          <div className="relative">
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">₹</span>
            <input type="number" inputMode="numeric" min={0} value={value.max} onChange={(e) => set("max", e.target.value)} placeholder="Max" aria-label="Maximum price" className={`${adminField} w-24 pl-6`} />
          </div>
        </div>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          <span className="font-semibold tabular-nums text-foreground">{resultCount}</span> {resultCount === 1 ? "product" : "products"}
        </p>
        {dirty && (
          <Button type="button" variant="ghost" className="ml-auto h-9 text-xs" onClick={() => onChange(defaultProductFilters)}>
            <FilterX /> Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
