"use client";

import { Download, UserSearch } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { EmptyState } from "@/components/admin/common/empty-state";
import { PageHeader } from "@/components/admin/common/page-header";
import { SearchInput } from "@/components/admin/common/search-input";
import { StatusTabs } from "@/components/admin/sales/status-tabs";
import { Button } from "@/components/ui/button";
import { customersDemo } from "@/data/admin/customers";
import { ordersDemo } from "@/data/admin/orders";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { downloadCsv } from "@/lib/admin/csv";
import { buildCustomerStats, EMPTY_STATS } from "@/lib/admin/customer-stats";
import { CustomerTable } from "./customer-table";

type Tab = "all" | "retail" | "wholesale";

export function CustomersView() {
  const customers = useDemoCollection(customersDemo);
  const orders = useDemoCollection(ordersDemo);
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");

  const stats = useMemo(() => buildCustomerStats(orders.items), [orders.items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.items.filter((c) => (tab === "all" || c.type === tab) && (!q || `${c.name} ${c.businessName ?? ""} ${c.email} ${c.phone} ${c.addresses[0]?.city ?? ""}`.toLowerCase().includes(q)));
  }, [customers.items, tab, query]);

  const tabs = [
    { key: "all" as Tab, label: "All customers", count: customers.items.length },
    { key: "retail" as Tab, label: "Retail", count: customers.items.filter((c) => c.type === "retail").length },
    { key: "wholesale" as Tab, label: "Wholesale", count: customers.items.filter((c) => c.type === "wholesale").length },
  ];

  const exportCsv = () =>
    downloadCsv("customers-demo.csv", [
      ["ID", "Name", "Business", "Type", "Email", "Phone", "City", "Orders", "Total spent", "Joined"],
      ...filtered.map((c) => {
        const s = stats.get(c.id) ?? EMPTY_STATS;
        return [c.id, c.name, c.businessName, c.type, c.email, c.phone, c.addresses[0]?.city, s.orders, s.spent, c.joinedAt];
      }),
    ]);

  return (
    <>
      <PageHeader
        title="Customers"
        description="Everyone who has shopped with you, retail and wholesale. All data here is fictional demo data."
        actions={
          <Button variant="outline" className="h-10 bg-white" onClick={exportCsv} disabled={filtered.length === 0}>
            <Download /> Export CSV
          </Button>
        }
      />
      <AdminCard flush>
        <StatusTabs tabs={tabs} value={tab} onChange={setTab} label="Customer type" />
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
          <SearchInput value={query} onChange={setQuery} placeholder="Search name, email, phone or city…" label="Search customers" className="sm:max-w-sm sm:flex-1" />
          <p className="text-xs text-muted-foreground sm:ml-auto" aria-live="polite">
            <span className="font-semibold tabular-nums text-foreground">{filtered.length}</span> customers
          </p>
        </div>
        <CustomerTable
          customers={filtered}
          stats={stats}
          empty={<EmptyState icon={UserSearch} title="No customers found" description="Try another search or customer type." action={<Button variant="outline" onClick={() => { setQuery(""); setTab("all"); }}>Clear filters</Button>} />}
        />
      </AdminCard>
    </>
  );
}
