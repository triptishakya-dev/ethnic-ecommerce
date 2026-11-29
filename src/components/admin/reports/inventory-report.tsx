"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Tooltip, XAxis, YAxis } from "recharts";
import { AdminCard } from "@/components/admin/common/admin-card";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { ChartFrame, ChartTooltipCard } from "@/components/admin/dashboard/chart-frame";
import { StockStatus } from "@/components/admin/inventory/stock-status";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { CHART } from "@/lib/admin/chart-colors";
import { formatCurrency, formatNumber } from "@/lib/admin/format-currency";
import { stockState, type AdminProduct, type StockState } from "@/types/admin/product";
import { KpiTile } from "./kpi-tile";

const SLICES = [
  { key: "in-stock", label: "In stock", color: CHART.success },
  { key: "low-stock", label: "Low stock", color: CHART.warning },
  { key: "out-of-stock", label: "Out of stock", color: CHART.danger },
] as const;

export function InventoryReport() {
  const { items } = useDemoCollection(productsDemo);
  const [filter, setFilter] = useState<"all" | StockState>("all");

  const active = useMemo(() => items.filter((p) => p.active), [items]);
  const counts = useMemo(() => SLICES.map((s) => ({ ...s, count: active.filter((p) => stockState(p) === s.key).length })), [active]);
  const units = active.reduce((s, p) => s + p.stock, 0);
  const value = active.reduce((s, p) => s + p.stock * p.price, 0);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    active.forEach((p) => map.set(p.category, (map.get(p.category) ?? 0) + p.stock));
    return [...map.entries()].map(([category, stock]) => ({ category: category.charAt(0).toUpperCase() + category.slice(1), stock }));
  }, [active]);

  const list = useMemo(() => (filter === "all" ? active : active.filter((p) => stockState(p) === filter)), [active, filter]);

  const columns: Column<AdminProduct>[] = [
    {
      id: "name",
      header: "Product",
      sortValue: (p) => p.name,
      className: "min-w-[13rem]",
      cell: (p) => (
        <div className="min-w-0">
          <Link href={`/admin/products/${p.id}`} className="-my-1.5 block max-w-[18rem] truncate py-1.5 font-medium hover:text-brand-burgundy">
            {p.name}
          </Link>
          <p className="text-xs text-muted-foreground">{p.sku}</p>
        </div>
      ),
    },
    { id: "category", header: "Category", sortValue: (p) => p.category, cell: (p) => <span className="capitalize">{p.category}</span> },
    { id: "stock", header: "On hand", align: "right", sortValue: (p) => p.stock, cell: (p) => <span className="font-semibold tabular-nums">{p.stock}</span> },
    { id: "threshold", header: "Threshold", align: "right", sortValue: (p) => p.lowStockThreshold, cell: (p) => <span className="tabular-nums text-muted-foreground">{p.lowStockThreshold}</span> },
    { id: "value", header: "Retail value", align: "right", sortValue: (p) => p.stock * p.price, cell: (p) => <span className="tabular-nums">{formatCurrency(p.stock * p.price)}</span> },
    { id: "status", header: "Status", sortValue: (p) => (p.stock <= 0 ? 0 : p.stock <= p.lowStockThreshold ? 1 : 2), cell: (p) => <StockStatus product={p} /> },
  ];

  return (
    <div className="space-y-6">
      <section aria-label="Inventory summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label="Units on hand" value={formatNumber(units)} caption={`${active.length} active products`} />
        <KpiTile label="Stock value (retail)" value={formatCurrency(value)} caption="at selling price" />
        <KpiTile label="Low stock" value={String(counts[1].count)} caption="at or below threshold" />
        <KpiTile label="Out of stock" value={String(counts[2].count)} caption="need restocking" />
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <AdminCard title="Stock by category" description="Units on hand">
          <ChartFrame height={240} label={`Bar chart of units on hand by category: ${byCategory.map((c) => `${c.category} ${c.stock}`).join(", ")}.`}>
            <BarChart data={byCategory} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={CHART.grid} vertical={false} />
              <XAxis dataKey="category" tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 12 }} />
              <YAxis width={40} tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 11 }} />
              <Tooltip
                cursor={{ fill: CHART.roseSoft, opacity: 0.35 }}
                content={({ active: a, payload }) => {
                  if (!a || !payload?.length) return null;
                  const p = payload[0].payload as (typeof byCategory)[number];
                  return <ChartTooltipCard title={p.category} rows={[{ label: "Units", value: formatNumber(p.stock), color: CHART.burgundy }]} />;
                }}
              />
              <Bar dataKey="stock" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                {byCategory.map((c) => (
                  <Cell key={c.category} fill={CHART.rose} />
                ))}
              </Bar>
            </BarChart>
          </ChartFrame>
        </AdminCard>

        <AdminCard title="Stock health" description="Active products by status">
          <ul className="space-y-4">
            {counts.map((s) => (
              <li key={s.key}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                    {s.label}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {s.count} <span className="font-normal text-muted-foreground">of {active.length}</span>
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted" role="presentation">
                  <div className="h-full rounded-full" style={{ width: `${active.length ? (s.count / active.length) * 100 : 0}%`, backgroundColor: s.color }} />
                </div>
              </li>
            ))}
          </ul>
        </AdminCard>
      </div>

      <AdminCard
        title="Stock levels"
        flush
        action={
          <Select value={filter} onValueChange={(v) => setFilter(v as "all" | StockState)}>
            <SelectTrigger aria-label="Stock status" className="h-9 w-[10.5rem] bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All products</SelectItem>
              <SelectItem value="in-stock">In stock</SelectItem>
              <SelectItem value="low-stock">Low stock</SelectItem>
              <SelectItem value="out-of-stock">Out of stock</SelectItem>
            </SelectContent>
          </Select>
        }
      >
        <DataTable columns={columns} data={list} getRowId={(p) => p.id} caption="Inventory report" minWidth={860} defaultSort={{ id: "status", dir: "asc" }} />
      </AdminCard>
    </div>
  );
}
