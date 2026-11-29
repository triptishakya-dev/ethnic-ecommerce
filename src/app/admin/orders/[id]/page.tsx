import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetails } from "@/components/admin/orders/order-details";
import { adminOrderSeed } from "@/data/admin/orders";

export const metadata: Metadata = { title: "Order Details" };

export function generateStaticParams() {
  return adminOrderSeed.map((o) => ({ id: o.id }));
}

async function Detail({ params }: { params: PageProps<"/admin/orders/[id]">["params"] }) {
  const { id } = await params;
  return <OrderDetails id={id} />;
}

export default function Page({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" aria-hidden />}>
      <Detail params={params} />
    </Suspense>
  );
}
