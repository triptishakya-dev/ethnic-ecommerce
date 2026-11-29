import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/common/page-header";
import { ProductEditor } from "@/components/admin/products/product-editor";
import { adminProductSeed } from "@/data/admin/products";

export const metadata: Metadata = { title: "Edit Product" };

export function generateStaticParams() {
  return adminProductSeed.map((p) => ({ id: p.id }));
}

async function Editor({ params }: { params: PageProps<"/admin/products/[id]">["params"] }) {
  const { id } = await params;
  return <ProductEditor id={id} />;
}

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return (
    <>
      <PageHeader title="Edit product" description="Update details, pricing, measurements and stock." />
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" aria-hidden />}>
        <Editor params={params} />
      </Suspense>
    </>
  );
}
