"use client";

import { PackageCheck } from "lucide-react";
import { AdminImage } from "@/components/admin/common/admin-image";
import Link from "next/link";
import { useMemo } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { EmptyState } from "@/components/admin/common/empty-state";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { stockState } from "@/types/admin/product";

export function LowStockWidget() {
  const { items } = useDemoCollection(productsDemo);
  const alerts = useMemo(
    () =>
      items
        .filter((p) => p.active && stockState(p) !== "in-stock")
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 6),
    [items],
  );
  const outCount = useMemo(() => items.filter((p) => p.active && p.stock <= 0).length, [items]);

  return (
    <AdminCard
      title="Low stock alerts"
      description={alerts.length ? `${alerts.length} need attention${outCount ? ` · ${outCount} out of stock` : ""}` : undefined}
      flush
      action={
        <Link href="/admin/inventory" className="hit-area text-xs font-medium text-brand-burgundy hover:underline">
          Manage inventory
        </Link>
      }
    >
      {alerts.length === 0 ? (
        <EmptyState icon={PackageCheck} title="All stocked up" description="No products are below their low-stock threshold." />
      ) : (
        <ul className="divide-y divide-border">
          {alerts.map((p) => {
            const state = stockState(p);
            const pct = Math.min(100, (p.stock / Math.max(1, p.lowStockThreshold * 2)) * 100);
            return (
              <li key={p.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <AdminImage src={p.images[0]} alt="" fill sizes="40px" className="object-cover object-top" />
                </span>
                <span className="min-w-0 flex-1">
                  <Link href={`/admin/products/${p.id}`} className="hit-area block truncate text-sm font-medium hover:text-brand-burgundy">
                    {p.name}
                  </Link>
                  <span className="mt-1.5 flex items-center gap-2">
                    <span className="h-1.5 w-20 overflow-hidden rounded-full bg-muted" aria-hidden>
                      <span className={state === "out-of-stock" ? "block h-full bg-danger" : "block h-full bg-warning"} style={{ width: `${Math.max(pct, 4)}%` }} />
                    </span>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {p.stock} / threshold {p.lowStockThreshold}
                    </span>
                  </span>
                </span>
                <StatusBadge status={state} />
              </li>
            );
          })}
        </ul>
      )}
    </AdminCard>
  );
}
