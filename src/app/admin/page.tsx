import type { Metadata } from "next";
import { DashboardView } from "@/components/admin/dashboard/dashboard-view";

export const metadata: Metadata = { title: { absolute: "Dashboard | Demo Admin" } };

export default function AdminDashboardPage() {
  return <DashboardView />;
}
