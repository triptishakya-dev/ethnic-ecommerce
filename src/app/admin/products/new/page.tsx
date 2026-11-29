import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/common/page-header";
import { ProductForm } from "@/components/admin/products/product-form";

export const metadata: Metadata = { title: "Add Product" };

export default function NewProductPage() {
  return (
    <>
      <PageHeader title="Add product" description="Create a new product listing with pricing, media and measurements." />
      <ProductForm mode="create" />
    </>
  );
}
