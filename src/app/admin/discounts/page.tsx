import type { Metadata } from "next";
import { Suspense } from "react";
import { DiscountsView } from "@/components/admin/marketing/discounts-view";

export const metadata: Metadata = { title: "Discounts & Coupons" };

export default function Page() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" aria-hidden />}>
      <DiscountsView />
    </Suspense>
  );
}
