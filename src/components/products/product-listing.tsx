"use client";

import { SearchX, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SORT_OPTIONS } from "@/lib/constants";
import { applyFilters, buildFacets, countActiveFilters, parseFilters, sortProducts } from "@/lib/filters";
import { formatPrice } from "@/lib/format-price";
import type { Product } from "@/types/product";
import { ProductFilters, type UpdateParams } from "./product-filters";
import { ProductGrid } from "./product-grid";
import { ProductSort } from "./product-sort";

const FILTER_KEYS = ["category", "fabric", "colour", "occasion", "minPrice", "maxPrice", "availability", "minDiscount"];

interface Chip {
  key: string;
  label: string;
  remove: (p: URLSearchParams) => void;
}

export function ProductListing({ products }: { products: Product[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);

  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const facets = useMemo(() => buildFacets(products), [products]);
  const filtered = useMemo(
    () => sortProducts(applyFilters(products, filters), filters.sort),
    [products, filters],
  );

  const update: UpdateParams = useCallback(
    (mutate) => {
      const next = new URLSearchParams(searchParams.toString());
      mutate(next);
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  const clearAll = () =>
    update((p) => {
      FILTER_KEYS.forEach((k) => p.delete(k));
    });

  const activeCount = countActiveFilters(filters, { min: facets.priceMin, max: facets.priceMax });

  const chips = useMemo<Chip[]>(() => {
    const out: Chip[] = [];
    const multi = (key: "category" | "fabric" | "colour" | "occasion", labelOf: (v: string) => string) =>
      filters[key].forEach((v) =>
        out.push({
          key: `${key}-${v}`,
          label: labelOf(v),
          remove: (p) => {
            const rest = p.getAll(key).filter((x) => x !== v);
            p.delete(key);
            rest.forEach((x) => p.append(key, x));
          },
        }),
      );
    const label = (list: { value: string; label: string }[]) => (v: string) =>
      list.find((i) => i.value === v)?.label ?? v;
    multi("category", label(facets.categories));
    multi("fabric", (v) => v);
    multi("colour", (v) => v);
    multi("occasion", label(facets.occasions));
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const lo = filters.minPrice ?? facets.priceMin;
      const hi = filters.maxPrice ?? facets.priceMax;
      out.push({
        key: "price",
        label:
          filters.minPrice === undefined
            ? `Under ${formatPrice(hi)}`
            : filters.maxPrice === undefined
              ? `${formatPrice(lo)}+`
              : `${formatPrice(lo)} – ${formatPrice(hi)}`,
        remove: (p) => {
          p.delete("minPrice");
          p.delete("maxPrice");
        },
      });
    }
    if (filters.inStock) out.push({ key: "stock", label: "In stock", remove: (p) => p.delete("availability") });
    if (filters.minDiscount)
      out.push({ key: "disc", label: `${filters.minDiscount}%+ off`, remove: (p) => p.delete("minDiscount") });
    return out;
  }, [filters, facets]);

  const sortLabel = SORT_OPTIONS.find((o) => o.value === filters.sort)?.label;

  return (
    <div className="grid gap-x-10 lg:grid-cols-[17rem_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block" aria-label="Product filters">
        <div className="sticky top-28 max-h-[calc(100dvh-8rem)] overflow-y-auto pr-3">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.2em]">Filters</h2>
            {activeCount > 0 && (
              <button type="button" onClick={clearAll} className="text-xs text-burgundy underline underline-offset-4">
                Clear all
              </button>
            )}
          </div>
          <ProductFilters facets={facets} filters={filters} update={update} idPrefix="d" />
        </div>
      </aside>

      <div className="min-w-0">
        {/* Toolbar */}
        <div className="sticky top-16 z-20 -mx-4 flex items-center justify-between gap-3 border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:top-auto lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:pt-0 lg:backdrop-blur-none">
          <div className="flex items-center gap-3">
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="flex h-11 items-center gap-2 border border-burgundy px-4 text-xs font-semibold uppercase tracking-[0.16em] text-burgundy lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                  {activeCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-burgundy px-1 text-[11px] text-white">
                      {activeCount}
                    </span>
                  )}
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="flex w-[90vw] max-w-sm flex-col gap-0 bg-canvas p-0">
                <SheetHeader className="border-b border-line px-5 py-4">
                  <SheetTitle className="font-heading text-2xl text-burgundy">Filters</SheetTitle>
                  <SheetDescription className="sr-only">Refine the products shown.</SheetDescription>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto px-5">
                  <ProductFilters facets={facets} filters={filters} update={update} idPrefix="m" />
                </div>
                <SheetFooter className="flex-row gap-3 border-t border-line bg-white p-4">
                  <Button
                    type="button"
                    variant="brand-outline"
                    size="cta"
                    className="flex-1"
                    onClick={clearAll}
                    disabled={activeCount === 0}
                  >
                    Clear all
                  </Button>
                  <Button type="button" variant="brand" size="cta" className="flex-1" onClick={() => setSheetOpen(false)}>
                    Show {filtered.length}
                  </Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
            <p className="hidden text-sm text-muted-ink sm:block" aria-live="polite">
              <span className="font-medium text-ink">{filtered.length}</span>
              {filtered.length !== products.length && <> of {products.length}</>}{" "}
              {filtered.length === 1 ? "style" : "styles"}
            </p>
          </div>
          <ProductSort
            value={filters.sort}
            onChange={(v) => update((p) => (v === "newest" ? p.delete("sort") : p.set("sort", v)))}
          />
        </div>

        <p className="mt-3 text-sm text-muted-ink sm:hidden">
          <span className="font-medium text-ink">{filtered.length}</span>
          {filtered.length !== products.length && <> of {products.length}</>}{" "}
          {filtered.length === 1 ? "style" : "styles"}
        </p>

        {/* Active filter chips */}
        {chips.length > 0 && (
          <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
            {chips.map((c) => (
              <li key={c.key}>
                <button
                  type="button"
                  onClick={() => update(c.remove)}
                  aria-label={`Remove filter ${c.label}`}
                  className="flex items-center gap-1.5 rounded-full border border-line bg-white py-1.5 pl-3.5 pr-2.5 text-xs text-ink transition-colors hover:border-burgundy"
                >
                  {c.label}
                  <X className="h-3.5 w-3.5 text-muted-ink" />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={clearAll} className="px-2 text-xs text-burgundy underline underline-offset-4">
                Clear all
              </button>
            </li>
          </ul>
        )}

        <div className="mt-6 lg:mt-8">
          {filtered.length > 0 ? (
            <ProductGrid products={filtered} columns={3} priorityCount={3} />
          ) : (
            <EmptyState
              icon={SearchX}
              title="No styles match these filters"
              description={`Try removing a filter or two. Sorted by ${sortLabel?.toLowerCase()}.`}
            >
              <Button type="button" variant="brand" size="cta" onClick={clearAll}>
                Clear all filters
              </Button>
            </EmptyState>
          )}
        </div>
      </div>
    </div>
  );
}

export function ListingSkeleton() {
  return (
    <div className="grid gap-x-10 lg:grid-cols-[17rem_minmax(0,1fr)]" aria-hidden>
      <div className="hidden space-y-4 lg:block">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-10 animate-pulse bg-ivory" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i}>
            <div className="aspect-[4/5] animate-pulse bg-ivory" />
            <div className="mt-3 h-4 w-3/4 animate-pulse bg-ivory" />
            <div className="mt-2 h-4 w-1/2 animate-pulse bg-ivory" />
          </div>
        ))}
      </div>
    </div>
  );
}
