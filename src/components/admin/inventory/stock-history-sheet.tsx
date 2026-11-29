"use client";

import { useMemo } from "react";
import { AdminImage } from "@/components/admin/common/admin-image";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { stockHistoryDemo } from "@/data/admin/inventory";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { formatDateTime } from "@/lib/admin/format-date";
import { cn } from "@/lib/utils";
import { STOCK_REASON_LABEL } from "@/types/admin/inventory";
import type { AdminProduct } from "@/types/admin/product";

export function StockHistorySheet({ product, onClose }: { product: AdminProduct | null; onClose: () => void }) {
  const { items } = useDemoCollection(stockHistoryDemo);
  const rows = useMemo(
    () => (product ? items.filter((m) => m.productId === product.id).sort((a, b) => b.at.localeCompare(a.at)) : []),
    [items, product],
  );

  return (
    <Sheet open={Boolean(product)} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-5 py-4 text-left">
          <SheetTitle>Stock history</SheetTitle>
          <SheetDescription>Demo history — generated sample data plus any changes you make here.</SheetDescription>
        </SheetHeader>
        {product && (
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
              <span className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                <AdminImage src={product.images[0]} alt="" fill sizes="44px" className="object-cover object-top" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{product.name}</p>
                <p className="text-xs text-muted-foreground">
                  {product.sku} · <strong className="tabular-nums text-foreground">{product.stock}</strong> in stock
                </p>
              </div>
            </div>

            {rows.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">No stock movements recorded yet.</p>
            ) : (
              <ol className="relative mt-6 space-y-5 border-l border-border pl-5">
                {rows.map((m) => (
                  <li key={m.id} className="relative">
                    <span aria-hidden className={cn("absolute -left-[1.62rem] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white", m.delta >= 0 ? "bg-success" : "bg-danger")} />
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-sm font-medium">{STOCK_REASON_LABEL[m.reason]}</p>
                      <span className={cn("text-sm font-semibold tabular-nums", m.delta >= 0 ? "text-success-fg" : "text-danger-fg")}>
                        {m.delta >= 0 ? "+" : "−"}
                        {Math.abs(m.delta)}
                      </span>
                    </div>
                    {m.note && <p className="mt-0.5 text-xs text-muted-foreground">{m.note}</p>}
                    <p className="mt-1 text-[11px] tabular-nums text-muted-foreground">
                      {formatDateTime(m.at)} · balance {m.balance} · {m.by}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
