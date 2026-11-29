"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/context/language-context";
import { formatPrice } from "@/lib/format-price";
import { searchProducts } from "@/lib/products";

const OPEN_EVENT = "amagi:open-search";

/** Opens the global search dialog from anywhere (e.g. the mobile bottom nav). */
export function openSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

const POPULAR = ["Banarasi saree", "Bridal lehenga", "Chikankari dupatta", "Organza", "Velvet", "Under 2999"];

export function SearchTrigger({ className }: { className?: string }) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={openSearch}
      aria-label={t("nav.search")}
      className={className}
    >
      <Search className="h-[19px] w-[19px]" strokeWidth={1.5} />
    </button>
  );
}

export function SearchDialog() {
  const { t } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const trimmed = query.trim();
  const results = useMemo(() => searchProducts(trimmed), [trimmed]);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    close();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : close())}>
      <DialogContent
        showCloseButton={false}
        className="top-[8%] max-h-[84dvh] translate-y-0 gap-0 overflow-hidden p-0 sm:top-[12%] sm:max-w-2xl"
      >
        <DialogTitle className="sr-only">Search the boutique</DialogTitle>
        <DialogDescription className="sr-only">Search sarees, lehengas and dupattas.</DialogDescription>

        <form onSubmit={submit} className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <Search className="h-5 w-5 shrink-0 text-muted-ink" strokeWidth={1.5} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("common.search.placeholder")}
            aria-label="Search products"
            className="h-10 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted-ink"
          />
          <button
            type="button"
            onClick={close}
            aria-label="Close search"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-ink hover:bg-ivory hover:text-ink"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </form>

        <div className="overflow-y-auto px-4 py-5 sm:px-5">
          {!trimmed && (
            <div>
              <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.22em] text-rose-dark">Popular searches</p>
              <div className="flex flex-wrap gap-2">
                {POPULAR.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="rounded-full border border-line px-3.5 py-1.5 text-sm text-ink/80 transition-colors hover:border-rose hover:text-burgundy"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {trimmed && results.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-ink">
              No matches for “{trimmed}”. Try “silk”, “bridal” or “dupatta”.
            </p>
          )}

          {results.length > 0 && (
            <>
              <ul className="divide-y divide-line">
                {results.slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/products/${p.slug}`}
                      onClick={close}
                      className="flex items-center gap-4 py-3 transition-colors hover:bg-ivory/60"
                    >
                      <span className="relative h-16 w-12 shrink-0 overflow-hidden rounded-sm bg-ivory">
                        <ImageWithFallback src={p.images[0]} alt={p.name} fill sizes="48px" className="object-cover object-top" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">{p.name}</span>
                        <span className="block text-xs capitalize text-muted-ink">
                          {p.category} · {p.fabric}
                        </span>
                      </span>
                      <span className="text-sm font-medium text-burgundy">{formatPrice(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={submit}
                className="mt-4 w-full border-t border-line pt-4 text-center text-sm font-medium text-burgundy hover:text-rose"
              >
                View all {results.length} result{results.length === 1 ? "" : "s"} →
              </button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
