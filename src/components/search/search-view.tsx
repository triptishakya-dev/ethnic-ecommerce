"use client";

import { Search, SearchX } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/common/empty-state";
import { ProductGrid } from "@/components/products/product-grid";
import { Button } from "@/components/ui/button";
import { searchProducts } from "@/lib/products";

const SUGGESTIONS = ["Banarasi saree", "Bridal lehenga", "Chikankari dupatta", "Organza", "Velvet", "Wedding", "Silk"];

function SearchForm({ initial }: { initial: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = value.trim();
        router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
      }}
      className="mx-auto flex max-w-2xl gap-2"
    >
      <label htmlFor="page-search" className="sr-only">
        Search products
      </label>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-ink" strokeWidth={1.5} />
        <input
          id="page-search"
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search sarees, lehengas, dupattas…"
          autoComplete="off"
          className="h-13 w-full border border-line bg-white py-3.5 pl-12 pr-4 text-base outline-none focus:border-burgundy"
        />
      </div>
      <Button type="submit" variant="brand" size="cta" className="h-[3.25rem]">
        Search
      </Button>
    </form>
  );
}

export function SearchView() {
  const params = useSearchParams();
  const q = (params.get("q") ?? "").trim();
  const results = useMemo(() => searchProducts(q), [q]);

  return (
    <div>
      <SearchForm key={q} initial={q} />

      <div className="mt-8 flex flex-wrap justify-center gap-2" aria-label="Suggested searches">
        {SUGGESTIONS.map((s) => (
          <Link
            key={s}
            href={`/search?q=${encodeURIComponent(s)}`}
            className="rounded-full border border-line px-3.5 py-1.5 text-sm text-ink/80 transition-colors hover:border-burgundy hover:text-burgundy"
          >
            {s}
          </Link>
        ))}
      </div>

      <div className="mt-12">
        {!q ? (
          <p className="py-10 text-center text-muted-ink">Type something above, or pick a suggestion to get started.</p>
        ) : results.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={`No results for “${q}”`}
            description="Check the spelling, try a more general term like “silk” or “bridal”, or browse everything."
          >
            <Button asChild variant="brand" size="cta">
              <Link href="/category/all">Browse all styles</Link>
            </Button>
          </EmptyState>
        ) : (
          <>
            <p className="mb-6 text-sm text-muted-ink" aria-live="polite">
              <span className="font-medium text-ink">{results.length}</span>{" "}
              {results.length === 1 ? "result" : "results"} for “{q}”
            </p>
            <ProductGrid products={results} />
          </>
        )}
      </div>
    </div>
  );
}
