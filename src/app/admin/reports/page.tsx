import type { Metadata } from "next";
import { Suspense } from "react";
import { ReportsView } from "@/components/admin/reports/reports-view";

export const metadata: Metadata = { title: "Reports & Analytics" };

export default function Page() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" aria-hidden />}>
      <ReportsView />
    </Suspense>
  );
}
