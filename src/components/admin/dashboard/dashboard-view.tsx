"use client";

import { Download, IndianRupee, PackageCheck, PackageSearch, Package, ShoppingCart, Users, Hourglass } from "lucide-react";
import { useMemo, useState } from "react";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { DateFilter, defaultDateRange, type DateRange } from "@/components/admin/common/date-filter";
import { PageHeader } from "@/components/admin/common/page-header";
import { Button } from "@/components/ui/button";
import { ordersDemo } from "@/data/admin/orders";
import { productsDemo } from "@/data/admin/products";
import type { DailyPoint } from "@/data/admin/dashboard";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { useGreeting } from "@/hooks/use-greeting";
import { pctChange, previousRange, sliceDaily, summarize, totalCustomersAt } from "@/lib/admin/analytics";
import { CHART } from "@/lib/admin/chart-colors";
import { downloadCsv } from "@/lib/admin/csv";
import { formatCompactCurrency, formatCurrency, formatNumber } from "@/lib/admin/format-currency";
import { formatDate } from "@/lib/admin/format-date";
import { addDays, createRng } from "@/lib/admin/seed";
import { inRange } from "@/components/admin/common/date-filter";
import { stockState } from "@/types/admin/product";
import { LowStockWidget } from "./low-stock-widget";
import { OrderOverview } from "./order-overview";
import { RecentCustomers } from "./recent-customers";
import { RecentOrders } from "./recent-orders";
import { RevenueChart } from "./revenue-chart";
import { SalesChart } from "./sales-chart";
import { StatCard } from "./stat-card";
import { TopCategories } from "./top-categories";
import { TopProducts } from "./top-products";
import { WholesaleEnquiriesWidget } from "./wholesale-enquiries-widget";

/** Collapses a long daily series into at most `n` points for a sparkline. */
function condense(points: DailyPoint[], pick: (p: DailyPoint) => number, n = 18): number[] {
  if (points.length === 0) return [0, 0];
  const size = Math.max(1, Math.ceil(points.length / n));
  const out: number[] = [];
  for (let i = 0; i < points.length; i += size) out.push(points.slice(i, i + size).reduce((s, p) => s + pick(p), 0));
  return out.length > 1 ? out : [out[0], out[0]];
}

const wobble = (seed: number, base: number) => {
  const rng = createRng(seed);
  return Array.from({ length: 14 }, () => base + rng.int(-2, 3));
};
const PENDING_SPARK = wobble(11, 8);
const LOWSTOCK_SPARK = wobble(23, 6);
const PRODUCTS_SPARK = Array.from({ length: 14 }, (_, i) => 18 + Math.floor(i / 2));

export function DashboardView() {
  const greeting = useGreeting();
  const { toast } = useAdminToast();
  const [range, setRange] = useState<DateRange>(defaultDateRange);

  const { items: products } = useDemoCollection(productsDemo);
  const { items: orders } = useDemoCollection(ordersDemo);

  const kpis = useMemo(() => {
    const cur = sliceDaily(range);
    const prevR = previousRange(range);
    const prev = sliceDaily(prevR);
    const cs = summarize(cur);
    const ps = summarize(prev);

    const totalNow = totalCustomersAt(range.to);
    const totalBefore = totalCustomersAt(addDays(range.from, -1));

    const added = products.filter((p) => inRange(p.createdAt, range)).length;
    const addedPrev = products.filter((p) => inRange(p.createdAt, prevR)).length;

    const pending = orders.filter((o) => o.status === "pending").length;
    const lowStock = products.filter((p) => p.active && stockState(p) !== "in-stock").length;
    const outOfStock = products.filter((p) => p.active && p.stock <= 0).length;

    const custSeries = condense(cur, (p) => p.newCustomers).reduce<number[]>(
      (arr, v) => [...arr, (arr.length ? arr[arr.length - 1] : totalBefore) + v],
      [],
    );

    return [
      {
        key: "revenue",
        title: "Total revenue",
        value: formatCurrency(cs.revenue),
        icon: IndianRupee,
        change: pctChange(cs.revenue, ps.revenue),
        caption: `vs ${formatCompactCurrency(ps.revenue)} previous period`,
        series: condense(cur, (p) => p.revenue),
        href: "/admin/reports?tab=revenue",
        color: CHART.burgundy,
      },
      {
        key: "orders",
        title: "Total orders",
        value: formatNumber(cs.orders),
        icon: ShoppingCart,
        change: pctChange(cs.orders, ps.orders),
        caption: `vs ${formatNumber(ps.orders)} previous period`,
        series: condense(cur, (p) => p.orders),
        href: "/admin/orders",
      },
      {
        key: "customers",
        title: "Total customers",
        value: formatNumber(totalNow),
        icon: Users,
        change: pctChange(totalNow, totalBefore),
        caption: `+${formatNumber(cs.newCustomers)} new this period`,
        series: custSeries,
        href: "/admin/customers",
        color: CHART.info,
      },
      {
        key: "products",
        title: "Total products",
        value: formatNumber(products.length),
        icon: Package,
        change: addedPrev ? pctChange(added, addedPrev) : added ? null : 0,
        caption: `${added} added this period`,
        series: PRODUCTS_SPARK,
        href: "/admin/products",
        color: CHART.success,
      },
      {
        key: "pending",
        title: "Pending orders",
        value: formatNumber(pending),
        icon: Hourglass,
        change: pctChange(pending, pending + 2),
        invert: true,
        caption: "need confirmation",
        series: PENDING_SPARK,
        href: "/admin/orders",
        color: CHART.warning,
      },
      {
        key: "lowstock",
        title: "Low stock products",
        value: formatNumber(lowStock),
        icon: PackageSearch,
        change: pctChange(lowStock, Math.max(1, lowStock - 1)),
        invert: true,
        caption: `${outOfStock} out of stock`,
        series: LOWSTOCK_SPARK,
        href: "/admin/inventory",
        color: CHART.danger,
      },
    ];
  }, [range, products, orders]);

  const exportReport = () => {
    const rows: (string | number)[][] = [["Date", "Revenue (INR)", "Orders", "New customers"]];
    sliceDaily(range).forEach((p) => rows.push([p.date, p.revenue, p.orders, p.newCustomers]));
    downloadCsv(`dashboard-report-${range.from}_to_${range.to}.csv`, rows);
    toast({ title: "Report downloaded (demo)", description: `Generated in your browser from sample data for ${formatDate(range.from)} – ${formatDate(range.to)}.`, tone: "info" });
  };

  return (
    <>
      <PageHeader
        title={`${greeting}, Admin`}
        description="Here's what's happening with your store today."
        actions={
          <>
            <DateFilter value={range} onChange={setRange} />
            <Button variant="outline" className="h-10 bg-white" onClick={exportReport}>
              <Download /> Export report
            </Button>
          </>
        }
      />

      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {kpis.map((k) => (
          <StatCard
            key={k.key}
            title={k.title}
            value={k.value}
            icon={k.icon}
            change={k.change}
            invertTone={k.invert}
            caption={k.caption}
            series={k.series}
            href={k.href}
            color={k.color}
          />
        ))}
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RevenueChart range={range} />
        </div>
        <div className="min-w-0">
          <OrderOverview range={range} />
        </div>

        <div className="min-w-0 xl:col-span-2">
          <SalesChart />
        </div>
        <div className="min-w-0">
          <TopCategories range={range} />
        </div>

        <div className="min-w-0 xl:col-span-2">
          <RecentOrders />
        </div>
        <div className="min-w-0">
          <TopProducts range={range} />
        </div>

        <div className="min-w-0">
          <LowStockWidget />
        </div>
        <div className="min-w-0">
          <RecentCustomers />
        </div>
        <div className="min-w-0">
          <WholesaleEnquiriesWidget />
        </div>
      </div>

      <p className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
        <PackageCheck className="h-4 w-4" /> All figures are generated demo data stored in your browser. Nothing here is real or sent to a server.
      </p>
    </>
  );
}
