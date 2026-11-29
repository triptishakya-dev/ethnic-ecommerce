"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { DISCOUNT_STEPS, type Facets, type FacetValue, type ListingFilters } from "@/lib/filters";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";

export type UpdateParams = (mutate: (params: URLSearchParams) => void) => void;

interface ProductFiltersProps {
  facets: Facets;
  filters: ListingFilters;
  update: UpdateParams;
  idPrefix?: string;
}

function toggleMulti(update: UpdateParams, key: string, value: string) {
  update((p) => {
    const current = p.getAll(key);
    p.delete(key);
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    next.forEach((v) => p.append(key, v));
  });
}

function CheckList({
  items,
  selected,
  paramKey,
  update,
  idPrefix,
}: {
  items: FacetValue[];
  selected: string[];
  paramKey: string;
  update: UpdateParams;
  idPrefix: string;
}) {
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const id = `${idPrefix}-${paramKey}-${item.value}`;
        return (
          <li key={item.value}>
            <label htmlFor={id} className="flex min-h-9 cursor-pointer items-center gap-3 text-sm text-ink/90">
              <Checkbox
                id={id}
                checked={selected.includes(item.value)}
                onCheckedChange={() => toggleMulti(update, paramKey, item.value)}
                className="data-[state=checked]:border-burgundy data-[state=checked]:bg-burgundy"
              />
              <span className="flex-1">{item.label}</span>
              <span className="text-xs text-muted-ink">{item.count}</span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

/** Dual-thumb price slider; commits to the URL on release. Remount (via key) to reset. */
function PriceFilter({ facets, filters, update }: Omit<ProductFiltersProps, "idPrefix">) {
  const { priceMin, priceMax } = facets;
  const [range, setRange] = useState<[number, number]>([
    Math.max(filters.minPrice ?? priceMin, priceMin),
    Math.min(filters.maxPrice ?? priceMax, priceMax),
  ]);

  const commit = ([lo, hi]: number[]) =>
    update((p) => {
      if (lo <= priceMin) p.delete("minPrice");
      else p.set("minPrice", String(lo));
      if (hi >= priceMax) p.delete("maxPrice");
      else p.set("maxPrice", String(hi));
    });

  const presets: { label: string; min?: number; max?: number }[] = [
    { label: "Under ₹2,999", max: 2999 },
    { label: "Under ₹4,999", max: 4999 },
    { label: "₹5,000+", min: 5000 },
  ];

  return (
    <div className="px-1 pb-2 pt-1">
      <Slider
        min={priceMin}
        max={priceMax}
        step={100}
        value={range}
        onValueChange={(v) => setRange([v[0], v[1]])}
        onValueCommit={commit}
        aria-label="Price range"
        className="[&_[data-slot=slider-range]]:bg-burgundy [&_[data-slot=slider-thumb]]:border-burgundy"
      />
      <div className="mt-3 flex items-center justify-between text-sm font-medium text-ink">
        <span>{formatPrice(range[0])}</span>
        <span>{formatPrice(range[1])}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {presets.map((pr) => {
          const active = pr.max === filters.maxPrice && pr.min === filters.minPrice;
          return (
            <button
              key={pr.label}
              type="button"
              aria-pressed={active}
              onClick={() =>
                update((p) => {
                  p.delete("minPrice");
                  p.delete("maxPrice");
                  if (!active) {
                    if (pr.min) p.set("minPrice", String(pr.min));
                    if (pr.max) p.set("maxPrice", String(pr.max));
                  }
                })
              }
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs transition-colors",
                active ? "border-burgundy bg-burgundy text-white" : "border-line text-ink/80 hover:border-rose",
              )}
            >
              {pr.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ProductFilters({ facets, filters, update, idPrefix = "f" }: ProductFiltersProps) {
  const sections = ["category", "price", "fabric", "colour", "occasion", "availability", "discount"];
  const priceKey = `${filters.minPrice ?? ""}-${filters.maxPrice ?? ""}`;

  return (
    <Accordion type="multiple" defaultValue={sections} className="w-full">
      {facets.categories.length > 1 && (
        <AccordionItem value="category" className="border-line">
          <AccordionTrigger className="py-4 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] hover:no-underline">
            Category
          </AccordionTrigger>
          <AccordionContent>
            <CheckList items={facets.categories} selected={filters.category} paramKey="category" update={update} idPrefix={idPrefix} />
          </AccordionContent>
        </AccordionItem>
      )}

      <AccordionItem value="price" className="border-line">
        <AccordionTrigger className="py-4 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] hover:no-underline">
          Price
        </AccordionTrigger>
        <AccordionContent>
          <PriceFilter key={priceKey} facets={facets} filters={filters} update={update} />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="fabric" className="border-line">
        <AccordionTrigger className="py-4 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] hover:no-underline">
          Fabric
        </AccordionTrigger>
        <AccordionContent>
          <CheckList items={facets.fabrics} selected={filters.fabric} paramKey="fabric" update={update} idPrefix={idPrefix} />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="colour" className="border-line">
        <AccordionTrigger className="py-4 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] hover:no-underline">
          Colour
        </AccordionTrigger>
        <AccordionContent>
          <ul className="flex flex-wrap gap-2.5 px-0.5 pb-1 pt-1">
            {facets.colours.map((c) => {
              const active = filters.colour.includes(c.value);
              return (
                <li key={c.value}>
                  <button
                    type="button"
                    onClick={() => toggleMulti(update, "colour", c.value)}
                    aria-pressed={active}
                    aria-label={`${c.label} (${c.count})`}
                    title={`${c.label} (${c.count})`}
                    className={cn(
                      "relative flex h-9 w-9 items-center justify-center rounded-full border border-black/10 ring-offset-2 transition-shadow",
                      active ? "ring-2 ring-burgundy" : "hover:ring-2 hover:ring-rose/60",
                    )}
                    style={
                      c.hex === "conic"
                        ? { background: "conic-gradient(#d98ba0, #e8a317, #4f8a6b, #2e4a8f, #6d3f8c, #d98ba0)" }
                        : { backgroundColor: c.hex }
                    }
                  >
                    {active && (
                      <Check
                        className={cn("h-4 w-4", c.value === "Ivory & Cream" ? "text-burgundy" : "text-white")}
                        strokeWidth={3}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          {filters.colour.length > 0 && (
            <p className="mt-3 text-xs text-muted-ink">{filters.colour.join(", ")}</p>
          )}
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="occasion" className="border-line">
        <AccordionTrigger className="py-4 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] hover:no-underline">
          Occasion
        </AccordionTrigger>
        <AccordionContent>
          <CheckList items={facets.occasions} selected={filters.occasion} paramKey="occasion" update={update} idPrefix={idPrefix} />
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="availability" className="border-line">
        <AccordionTrigger className="py-4 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] hover:no-underline">
          Availability
        </AccordionTrigger>
        <AccordionContent>
          <label htmlFor={`${idPrefix}-stock`} className="flex min-h-9 cursor-pointer items-center gap-3 text-sm text-ink/90">
            <Checkbox
              id={`${idPrefix}-stock`}
              checked={filters.inStock}
              onCheckedChange={(v) =>
                update((p) => (v ? p.set("availability", "in-stock") : p.delete("availability")))
              }
              className="data-[state=checked]:border-burgundy data-[state=checked]:bg-burgundy"
            />
            In stock only
          </label>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="discount" className="border-b-0 border-line">
        <AccordionTrigger className="py-4 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] hover:no-underline">
          Discount
        </AccordionTrigger>
        <AccordionContent>
          <ul className="space-y-1" role="radiogroup" aria-label="Minimum discount">
            {DISCOUNT_STEPS.map((d) => {
              const active = filters.minDiscount === d.value;
              return (
                <li key={d.value}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => update((p) => (d.value ? p.set("minDiscount", String(d.value)) : p.delete("minDiscount")))}
                    className="flex min-h-9 w-full items-center gap-3 text-left text-sm text-ink/90"
                  >
                    <span
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                        active ? "border-burgundy" : "border-input",
                      )}
                    >
                      {active && <span className="h-2 w-2 rounded-full bg-burgundy" />}
                    </span>
                    {d.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
