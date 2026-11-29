import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerDetails } from "@/components/admin/customers/customer-details";
import { adminCustomerSeed } from "@/data/admin/customers";

export const metadata: Metadata = { title: "Customer Profile" };

export function generateStaticParams() {
  return adminCustomerSeed.map((c) => ({ id: c.id }));
}

async function Detail({ params }: { params: PageProps<"/admin/customers/[id]">["params"] }) {
  const { id } = await params;
  return <CustomerDetails id={id} />;
}

export default function Page({ params }: PageProps<"/admin/customers/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" aria-hidden />}>
      <Detail params={params} />
    </Suspense>
  );
}
