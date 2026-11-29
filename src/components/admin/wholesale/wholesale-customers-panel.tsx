"use client";

import { Building2 } from "lucide-react";
import { useMemo, useState } from "react";
import { CustomerTable } from "@/components/admin/customers/customer-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { SearchInput } from "@/components/admin/common/search-input";
import { customersDemo } from "@/data/admin/customers";
import { ordersDemo } from "@/data/admin/orders";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { buildCustomerStats } from "@/lib/admin/customer-stats";

export function WholesaleCustomersPanel() {
  const customers = useDemoCollection(customersDemo);
  const orders = useDemoCollection(ordersDemo);
  const [query, setQuery] = useState("");

  const stats = useMemo(() => buildCustomerStats(orders.items), [orders.items]);
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.items.filter((c) => c.type === "wholesale" && (!q || `${c.businessName} ${c.contactPerson} ${c.gstin} ${c.addresses[0]?.city ?? ""}`.toLowerCase().includes(q)));
  }, [customers.items, query]);

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
        <SearchInput value={query} onChange={setQuery} placeholder="Search business, contact, GSTIN or city…" label="Search wholesale customers" className="sm:max-w-sm sm:flex-1" />
        <p className="text-xs text-muted-foreground sm:ml-auto" aria-live="polite">
          <span className="font-semibold tabular-nums text-foreground">{list.length}</span> accounts
        </p>
      </div>
      <CustomerTable variant="wholesale" customers={list} stats={stats} empty={<EmptyState icon={Building2} title="No wholesale accounts" description="Approve an enquiry to create one." />} />
    </>
  );
}
