"use client";

import { useMemo } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import type { DateRange } from "@/components/admin/common/date-filter";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { RevenueChart } from "@/components/admin/dashboard/revenue-chart";
import { SalesChart } from "@/components/admin/dashboard/sales-chart";
import { TopCategories } from "@/components/admin/dashboard/top-categories";
import { ordersDemo } from "@/data/admin/orders";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { pctChange, previousRange, sliceDaily, summarize } from "@/lib/admin/analytics";
import { formatCurrency, formatNumber } from "@/lib/admin/format-currency";
import { formatDate } from "@/lib/admin/format-date";
import { periodRows } from "@/lib/admin/reports";
import { KpiTile } from "./kpi-tile";

interface MethodRow {
  method: string;
  orders: number;
  revenue: number;
  share: number;
}

export function RevenueReport({ range }: { range: DateRange }) {
  const { items: orders } = useDemoCollection(ordersDemo);
  const daily = useMemo(() => sliceDaily(range), [range]);
  const cur = useMemo(() => summarize(daily), [daily]);
  const prev = useMemo(() => summarize(sliceDaily(previousRange(range))), [range]);
  const best = useMemo(() => daily.reduce((b, p) => (p.revenue > (b?.revenue ?? 0) ? p : b), daily[0]), [daily]);
  const avgDaily = daily.length ? cur.revenue / daily.length : 0;
  const trend = useMemo(() => periodRows(range), [range]);
  const growing = trend.filter((r) => r.revenue >= r.previousRevenue).length;

  // Payment mix comes from the 36 sample orders (paid ones, not cancelled) — it is not scaled to the range.
  const methods = useMemo<MethodRow[]>(() => {
    const map = new Map<string, MethodRow>();
    orders
      .filter((o) => o.status !== "cancelled" && o.paymentStatus !== "failed")
      .forEach((o) => {
        const cur = map.get(o.paymentMethod) ?? { method: o.paymentMethod, orders: 0, revenue: 0, share: 0 };
        cur.orders += 1;
        cur.revenue += o.total;
        map.set(o.paymentMethod, cur);
      });
    const list = [...map.values()];
    const total = list.reduce((s, m) => s + m.revenue, 0);
    return list.map((m) => ({ ...m, share: total ? (m.revenue / total) * 100 : 0 }));
  }, [orders]);

  const columns: Column<MethodRow>[] = [
    { id: "method", header: "Payment method", sortValue: (m) => m.method, cell: (m) => <span className="font-medium">{m.method}</span> },
    { id: "orders", header: "Orders", align: "right", sortValue: (m) => m.orders, cell: (m) => <span className="tabular-nums">{m.orders}</span> },
    { id: "revenue", header: "Revenue", align: "right", sortValue: (m) => m.revenue, cell: (m) => <span className="font-semibold tabular-nums">{formatCurrency(m.revenue)}</span> },
    { id: "share", header: "Share", align: "right", sortValue: (m) => m.share, cell: (m) => <span className="tabular-nums text-muted-foreground">{m.share.toFixed(0)}%</span> },
  ];

  return (
    <div className="space-y-6">
      <section aria-label="Revenue summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label="Total revenue" value={formatCurrency(cur.revenue)} change={pctChange(cur.revenue, prev.revenue)} caption="vs previous period" />
        <KpiTile label="Average per day" value={formatCurrency(Math.round(avgDaily))} caption={`${daily.length} days`} />
        <KpiTile label="Best day" value={best ? formatCurrency(best.revenue) : "—"} caption={best ? formatDate(best.date) : undefined} />
        <KpiTile label="Periods ahead of previous" value={`${growing} of ${trend.length}`} caption="in the chart below" />
      </section>

      <RevenueChart range={range} />

      <div className="grid gap-6 xl:grid-cols-2">
        <TopCategories range={range} />
        <AdminCard title="Revenue by payment method" description="From the sample orders (not tied to the date range)" flush>
          <DataTable columns={columns} data={methods} getRowId={(m) => m.method} caption="Revenue by payment method" minWidth={420} defaultSort={{ id: "revenue", dir: "desc" }} defaultPageSize={10} pageSizeOptions={[10]} />
          <p className="px-4 pb-4 text-xs text-muted-foreground sm:px-5">
            Based on {formatNumber(methods.reduce((s, m) => s + m.orders, 0))} paid or pending sample orders.
          </p>
        </AdminCard>
      </div>

      <SalesChart />
    </div>
  );
}
