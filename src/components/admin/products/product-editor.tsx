"use client";

import { PackageX } from "lucide-react";
import Link from "next/link";
import { AdminCard } from "@/components/admin/common/admin-card";
import { EmptyState } from "@/components/admin/common/empty-state";
import { Button } from "@/components/ui/button";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { ProductForm } from "./product-form";

/** Loads a product from the demo collection and shows the edit form (or a not-found state). */
export function ProductEditor({ id }: { id: string }) {
  const { items, hydrated } = useDemoCollection(productsDemo);
  const product = items.find((p) => p.id === id);

  if (!hydrated && !product) {
    return <div className="h-96 animate-pulse rounded-xl bg-muted" aria-hidden />;
  }

  if (!product) {
    return (
      <AdminCard>
        <EmptyState
          icon={PackageX}
          title="Product not found"
          description="It may have been deleted from the demo data."
          action={
            <Button asChild>
              <Link href="/admin/products">Back to products</Link>
            </Button>
          }
        />
      </AdminCard>
    );
  }

  // Remount the form when the underlying product changes (e.g. after "reset demo data").
  return <ProductForm key={product.id} mode="edit" product={product} />;
}
