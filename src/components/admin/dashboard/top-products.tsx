"use client";

import { AdminImage } from "@/components/admin/common/admin-image";
import Link from "next/link";
import { useMemo } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import type { DateRange } from "@/components/admin/common/date-filter";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { rangeShare } from "@/lib/admin/analytics";
import { formatCompactCurrency } from "@/lib/admin/format-currency";

export function TopProducts({ range }: { range: DateRange }) {
  const { items } = useDemoCollection(productsDemo);
  const share = useMemo(() => rangeShare(range), [range]);

  const top = useMemo(
    () =>
      [...items]
        .sort((a, b) => b.unitsSold - a.unitsSold)
        .slice(0, 5)
        .map((p) => {
          const units = Math.max(1, Math.round(p.unitsSold * share));
          return { p, units, revenue: units * p.price };
        }),
    [items, share],
  );

  return (
    <AdminCard
      title="Best selling products"
      description="By units sold in the selected period"
      action={
        <Link href="/admin/products" className="hit-area text-xs font-medium text-brand-burgundy hover:underline">
          All products
        </Link>
      }
    >
      <ol className="space-y-4">
        {top.map(({ p, units, revenue }, i) => (
          <li key={p.id} className="flex items-center gap-3">
            <span className="w-4 shrink-0 text-center text-xs font-semibold text-muted-foreground tabular-nums">{i + 1}</span>
            <span className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-muted">
              <AdminImage src={p.images[0]} alt="" fill sizes="44px" className="object-cover object-top" />
            </span>
            <span className="min-w-0 flex-1">
              <Link href={`/admin/products/${p.id}`} className="hit-area block truncate text-sm font-medium text-foreground hover:text-brand-burgundy">
                {p.name}
              </Link>
              <span className="block truncate text-xs capitalize text-muted-foreground">
                {p.category} · {p.sku}
              </span>
            </span>
            <span className="text-right">
              <span className="block text-sm font-semibold tabular-nums">{formatCompactCurrency(revenue)}</span>
              <span className="block text-xs tabular-nums text-muted-foreground">{units} sold</span>
            </span>
          </li>
        ))}
      </ol>
    </AdminCard>
  );
}
