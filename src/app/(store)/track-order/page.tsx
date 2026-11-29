import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import { TrackOrderView } from "@/components/pages/track-order-view";

export const metadata: Metadata = { title: "Track Order" };

export default function TrackOrderPage() {
  return (
    <>
      <PageHeader
        title="Track your order"
        eyebrow="Delivery status"
        description="Enter your order ID to see where your parcel is."
        crumbs={[{ label: "Home", href: "/" }, { label: "Track Order" }]}
      />
      <Container className="py-10 sm:py-16">
        <Suspense fallback={<div className="mx-auto h-40 max-w-2xl animate-pulse bg-ivory" aria-hidden />}>
          <TrackOrderView />
        </Suspense>
      </Container>
    </>
  );
}
