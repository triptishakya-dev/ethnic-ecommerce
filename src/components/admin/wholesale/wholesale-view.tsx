"use client";

import { PageHeader } from "@/components/admin/common/page-header";
import { StatusTabs } from "@/components/admin/sales/status-tabs";
import { customersDemo } from "@/data/admin/customers";
import { enquiriesDemo } from "@/data/admin/wholesale";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { useTabParam } from "@/hooks/use-tab-param";
import { AdminCard } from "@/components/admin/common/admin-card";
import { EnquiriesPanel } from "./enquiries-panel";
import { PricingPanel } from "./pricing-panel";
import { WholesaleCustomersPanel } from "./wholesale-customers-panel";

const TABS = ["customers", "enquiries", "pricing"] as const;
type Tab = (typeof TABS)[number];

const COPY: Record<Tab, { title: string; description: string }> = {
  customers: { title: "Wholesale customers", description: "Boutiques and resellers with wholesale accounts." },
  enquiries: { title: "Wholesale enquiries", description: "Review requests from businesses and approve them into accounts." },
  pricing: { title: "Wholesale pricing", description: "Set wholesale prices and minimum order quantities per product." },
};

export function WholesaleView() {
  const [tab, setTab] = useTabParam(TABS, "customers");
  const customers = useDemoCollection(customersDemo);
  const enquiries = useDemoCollection(enquiriesDemo);
  const products = useDemoCollection(productsDemo);

  const tabs = [
    { key: "customers" as Tab, label: "Customers", count: customers.items.filter((c) => c.type === "wholesale").length },
    { key: "enquiries" as Tab, label: "Enquiries", count: enquiries.items.filter((e) => e.status === "new").length },
    { key: "pricing" as Tab, label: "Pricing", count: products.items.length },
  ];

  return (
    <>
      <PageHeader title={COPY[tab].title} description={`${COPY[tab].description} Demo data only.`} />
      <AdminCard flush>
        <StatusTabs tabs={tabs} value={tab} onChange={setTab} label="Wholesale sections" />
        {tab === "customers" && <WholesaleCustomersPanel />}
        {tab === "enquiries" && <EnquiriesPanel />}
        {tab === "pricing" && <PricingPanel />}
      </AdminCard>
    </>
  );
}
