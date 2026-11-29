"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { DateFilter, defaultDateRange, type DateRange } from "@/components/admin/common/date-filter";
import { PageHeader } from "@/components/admin/common/page-header";
import { Button } from "@/components/ui/button";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { useTabParam } from "@/hooks/use-tab-param";
import { autoGranularity } from "@/lib/admin/analytics";
import { downloadCsv } from "@/lib/admin/csv";
import { periodRows } from "@/lib/admin/reports";
import { stockState } from "@/types/admin/product";
import { InventoryReport } from "./inventory-report";
import { RevenueReport } from "./revenue-report";
import { SalesReport } from "./sales-report";
import { StatusTabs } from "@/components/admin/sales/status-tabs";
import { AdminCard } from "@/components/admin/common/admin-card";

const TABS = ["sales", "revenue", "inventory"] as const;
type Tab = (typeof TABS)[number];

const COPY: Record<Tab, { title: string; description: string }> = {
  sales: { title: "Sales Reports", description: "Orders, average order value and best sellers for the period." },
  revenue: { title: "Revenue Reports", description: "Revenue trends, category mix and payment methods." },
  inventory: { title: "Inventory Reports", description: "Current stock levels and stock health. Always shows today's stock." },
};

export function ReportsView() {
  const [tab, setTab] = useTabParam(TABS, "sales");
  const [range, setRange] = useState<DateRange>(defaultDateRange);
  const { items: products } = useDemoCollection(productsDemo);
  const { toast } = useAdminToast();

  const exportCsv = () => {
    if (tab === "inventory") {
      downloadCsv("inventory-report-demo.csv", [
        ["SKU", "Product", "Category", "On hand", "Low-stock threshold", "Status", "Retail value"],
        ...products.filter((p) => p.active).map((p) => [p.sku, p.name, p.category, p.stock, p.lowStockThreshold, stockState(p), p.stock * p.price]),
      ]);
    } else {
      downloadCsv(`${tab}-report-demo-${range.from}-to-${range.to}.csv`, [
        ["Period", "Orders", "Revenue (INR)", "Average order (INR)", "New customers", "Previous period revenue (INR)"],
        ...periodRows(range, autoGranularity(range)).map((r) => [r.span, r.orders, r.revenue, r.aov, r.newCustomers, r.previousRevenue]),
      ]);
    }
    toast({ title: "CSV exported", description: "Generated in your browser from demo data.", tone: "success" });
  };

  const tabs = [
    { key: "sales" as Tab, label: "Sales" },
    { key: "revenue" as Tab, label: "Revenue" },
    { key: "inventory" as Tab, label: "Inventory" },
  ];

  return (
    <>
      <PageHeader
        title={COPY[tab].title}
        description={`${COPY[tab].description} Demo data only.`}
        actions={
          <>
            {tab !== "inventory" && <DateFilter value={range} onChange={setRange} />}
            <Button variant="outline" className="h-10 bg-white" onClick={exportCsv}>
              <Download /> Export CSV
            </Button>
          </>
        }
      />
      <div className="mb-6">
        <AdminCard flush>
          <StatusTabs tabs={tabs} value={tab} onChange={setTab} label="Report type" />
        </AdminCard>
      </div>
      {tab === "sales" && <SalesReport range={range} />}
      {tab === "revenue" && <RevenueReport range={range} />}
      {tab === "inventory" && <InventoryReport />}
    </>
  );
}
