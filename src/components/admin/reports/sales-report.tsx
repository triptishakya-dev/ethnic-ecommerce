"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { AdminCard } from "@/components/admin/common/admin-card";
import type { DateRange } from "@/components/admin/common/date-filter";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { ChartFrame, ChartTooltipCard } from "@/components/admin/dashboard/chart-frame";
import { OrderOverview } from "@/components/admin/dashboard/order-overview";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { autoGranularity, pctChange, previousRange, rangeShare, sliceDaily, summarize } from "@/lib/admin/analytics";
import { CHART } from "@/lib/admin/chart-colors";
import { formatCurrency, formatNumber } from "@/lib/admin/format-currency";
import { periodRows, type PeriodRow } from "@/lib/admin/reports";
import { KpiTile } from "./kpi-tile";

export function SalesReport({ range }: { range: DateRange }) {
  const { items: products } = useDemoCollection(productsDemo);
  const granularity = autoGranularity(range);
  const rows = useMemo(() => periodRows(range, granularity), [range, granularity]);
  const cur = useMemo(() => summarize(sliceDaily(range)), [range]);
  const prev = useMemo(() => summarize(sliceDaily(previousRange(range))), [range]);
  const aov = cur.orders ? cur.revenue / cur.orders : 0;
  const prevAov = prev.orders ? prev.revenue / prev.orders : 0;

  const share = useMemo(() => rangeShare(range), [range]);
  const top = useMemo(
    () =>
      [...products]
        .sort((a, b) => b.unitsSold - a.unitsSold)
        .slice(0, 8)
        .map((p) => {
          const units = Math.max(1, Math.round(p.unitsSold * share));
          return { id: p.id, name: p.name, sku: p.sku, category: p.category, units, revenue: units * p.price };
        }),
    [products, share],
  );

  const columns: Column<PeriodRow>[] = [
    { id: "label", header: granularity === "month" ? "Month" : granularity === "week" ? "Week of" : "Day", cell: (r) => <span className="whitespace-nowrap font-medium">{r.span}</span> },
    { id: "orders", header: "Orders", align: "right", sortValue: (r) => r.orders, cell: (r) => <span className="tabular-nums">{formatNumber(r.orders)}</span> },
    { id: "revenue", header: "Revenue", align: "right", sortValue: (r) => r.revenue, cell: (r) => <span className="font-semibold tabular-nums">{formatCurrency(r.revenue)}</span> },
    { id: "aov", header: "Avg. order", align: "right", sortValue: (r) => r.aov, cell: (r) => <span className="tabular-nums text-muted-foreground">{formatCurrency(r.aov)}</span> },
    { id: "cust", header: "New customers", align: "right", sortValue: (r) => r.newCustomers, cell: (r) => <span className="tabular-nums text-muted-foreground">{formatNumber(r.newCustomers)}</span> },
  ];

  return (
    <div className="space-y-6">
      <section aria-label="Sales summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label="Orders" value={formatNumber(cur.orders)} change={pctChange(cur.orders, prev.orders)} caption="vs previous period" />
        <KpiTile label="Revenue" value={formatCurrency(cur.revenue)} change={pctChange(cur.revenue, prev.revenue)} caption="vs previous period" />
        <KpiTile label="Average order value" value={formatCurrency(Math.round(aov))} change={pctChange(aov, prevAov)} caption="vs previous period" />
        <KpiTile label="New customers" value={formatNumber(cur.newCustomers)} change={pctChange(cur.newCustomers, prev.newCustomers)} caption="vs previous period" />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <AdminCard title="Orders over time" description={`Orders per ${granularity}`}>
          <ChartFrame height={280} label={`Bar chart of orders per ${granularity}. Total ${formatNumber(cur.orders)}.`}>
            <BarChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={CHART.grid} vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 11 }} minTickGap={24} />
              <YAxis width={40} tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 11 }} />
              <Tooltip
                cursor={{ fill: CHART.roseSoft, opacity: 0.35 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const p = payload[0].payload as PeriodRow;
                  return (
                    <ChartTooltipCard
                      title={p.span}
                      rows={[
                        { label: "Orders", value: formatNumber(p.orders), color: CHART.burgundy },
                        { label: "Revenue", value: formatCurrency(p.revenue) },
                      ]}
                    />
                  );
                }}
              />
              <Bar dataKey="orders" fill={CHART.rose} radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ChartFrame>
        </AdminCard>
        <OrderOverview range={range} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <AdminCard title="Best sellers" description="Estimated units for the period" flush>
          <ol className="divide-y divide-border">
            {top.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <span className="w-4 text-center text-xs font-semibold tabular-nums text-muted-foreground">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <Link href={`/admin/products/${p.id}`} className="hit-area block truncate text-sm font-medium hover:text-brand-burgundy">
                    {p.name}
                  </Link>
                  <span className="block truncate text-xs capitalize text-muted-foreground">
                    {p.category} · {p.sku}
                  </span>
                </span>
                <span className="text-right text-sm">
                  <span className="block font-semibold tabular-nums">{formatCurrency(p.revenue)}</span>
                  <span className="block text-xs tabular-nums text-muted-foreground">{p.units} sold</span>
                </span>
              </li>
            ))}
          </ol>
        </AdminCard>

        <AdminCard title="Breakdown" description={`By ${granularity}`} flush>
          <DataTable columns={columns} data={rows} getRowId={(r) => r.span} caption="Sales breakdown" minWidth={520} defaultPageSize={10} />
        </AdminCard>
      </div>
    </div>
  );
}
