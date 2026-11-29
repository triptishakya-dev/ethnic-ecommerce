"use client";

import { AdminCard } from "@/components/admin/common/admin-card";
import { PageHeader } from "@/components/admin/common/page-header";
import { StatusTabs } from "@/components/admin/sales/status-tabs";
import { backInStockDemo } from "@/data/admin/notifications";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { useTabParam } from "@/hooks/use-tab-param";
import { BackInStockPanel } from "./back-in-stock-panel";
import { ActivityPanel } from "./activity-panel";

const TABS = ["overview", "back-in-stock"] as const;
type Tab = (typeof TABS)[number];

export function NotificationsView() {
  const [tab, setTab] = useTabParam(TABS, "overview");
  const requests = useDemoCollection(backInStockDemo);

  const tabs = [
    { key: "overview" as Tab, label: "Activity" },
    { key: "back-in-stock" as Tab, label: "Back-in-stock requests", count: requests.items.filter((r) => r.status === "waiting").length },
  ];

  return (
    <>
      <PageHeader
        title={tab === "overview" ? "Notifications" : "Back-in-Stock Requests"}
        description={tab === "overview" ? "Orders, stock alerts, enquiries and reviews in one place. Demo feed." : "Customers waiting for sold-out products. Notifications are simulated — no emails are sent."}
      />
      <AdminCard flush>
        <StatusTabs tabs={tabs} value={tab} onChange={setTab} label="Notification sections" />
        {tab === "overview" ? <ActivityPanel /> : <BackInStockPanel />}
      </AdminCard>
    </>
  );
}
