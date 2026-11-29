import type { Metadata } from "next";
import { Suspense } from "react";
import { WholesaleView } from "@/components/admin/wholesale/wholesale-view";

export const metadata: Metadata = { title: "Wholesale" };

export default function Page() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" aria-hidden />}>
      <WholesaleView />
    </Suspense>
  );
}
