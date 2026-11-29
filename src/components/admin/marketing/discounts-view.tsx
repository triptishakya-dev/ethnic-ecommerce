"use client";

import { AdminCard } from "@/components/admin/common/admin-card";
import { PageHeader } from "@/components/admin/common/page-header";
import { StatusTabs } from "@/components/admin/sales/status-tabs";
import { couponsDemo, offersDemo } from "@/data/admin/marketing";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { useTabParam } from "@/hooks/use-tab-param";
import { DEMO_TODAY } from "@/lib/admin/constants";
import { scheduleStatus } from "@/types/admin/marketing";
import { CouponsPanel } from "./coupons-panel";
import { OffersPanel } from "./offers-panel";

const TABS = ["coupons", "offers"] as const;
type Tab = (typeof TABS)[number];

export function DiscountsView() {
  const [tab, setTab] = useTabParam(TABS, "coupons");
  const coupons = useDemoCollection(couponsDemo);
  const offers = useDemoCollection(offersDemo);

  const tabs = [
    { key: "coupons" as Tab, label: "Coupons", count: coupons.items.filter((c) => scheduleStatus(c, DEMO_TODAY) === "active").length },
    { key: "offers" as Tab, label: "Promotional offers", count: offers.items.filter((o) => scheduleStatus(o, DEMO_TODAY) === "active").length },
  ];

  return (
    <>
      <PageHeader
        title={tab === "coupons" ? "Discounts & Coupons" : "Promotional Offers"}
        description={tab === "coupons" ? "Codes customers enter at checkout. Counts on the tabs show what is live today. Demo data only." : "Automatic offers shown across the storefront. Demo data only."}
      />
      <AdminCard flush>
        <StatusTabs tabs={tabs} value={tab} onChange={setTab} label="Discount sections" />
        {tab === "coupons" ? <CouponsPanel /> : <OffersPanel />}
      </AdminCard>
    </>
  );
}
