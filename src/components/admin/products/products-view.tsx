"use client";

import { Download, PackageSearch, Plus, Upload } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { ConfirmDialog } from "@/components/admin/common/confirm-dialog";
import { EmptyState } from "@/components/admin/common/empty-state";
import { PageHeader } from "@/components/admin/common/page-header";
import { Button } from "@/components/ui/button";
import { categoriesDemo } from "@/data/admin/categories";
import { collectionsDemo } from "@/data/admin/collections";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { DEMO_TODAY } from "@/lib/admin/constants";
import { downloadCsv } from "@/lib/admin/csv";
import { nextId } from "@/lib/admin/demo-storage";
import { stockState, type AdminProduct } from "@/types/admin/product";
import { ImportProductsDialog } from "./import-products-dialog";
import { defaultProductFilters, ProductFilters, type ProductFilterState } from "./product-filters";
import { ProductTable } from "./product-table";

export function ProductsView() {
  const { toast } = useAdminToast();
  const products = useDemoCollection(productsDemo);
  const { items: categories } = useDemoCollection(categoriesDemo);
  const { items: collections } = useDemoCollection(collectionsDemo);

  const [filters, setFilters] = useState<ProductFilterState>(defaultProductFilters);
  const [toDelete, setToDelete] = useState<AdminProduct | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const topCategories = useMemo(() => categories.filter((c) => c.parentId === null && c.kind === "regular"), [categories]);
  const categoryLabel = (slug: string) => topCategories.find((c) => c.slug === slug)?.name ?? slug;

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const min = filters.min === "" ? null : Number(filters.min);
    const max = filters.max === "" ? null : Number(filters.max);
    return products.items.filter((p) => {
      if (q && !`${p.name} ${p.sku} ${p.tags.join(" ")}`.toLowerCase().includes(q)) return false;
      if (filters.category !== "all" && p.category !== filters.category) return false;
      if (filters.collection !== "all" && !p.collections.includes(filters.collection)) return false;
      if (filters.stock !== "all" && stockState(p) !== filters.stock) return false;
      if (filters.status === "active" && !p.active) return false;
      if (filters.status === "inactive" && p.active) return false;
      if (min !== null && p.price < min) return false;
      if (max !== null && p.price > max) return false;
      return true;
    });
  }, [products.items, filters]);

  const duplicate = (p: AdminProduct) => {
    const siblings = products.items;
    let sku = `${p.sku}-COPY`;
    let n = 2;
    while (siblings.some((x) => x.sku === sku)) sku = `${p.sku}-COPY${n++}`;
    let slug = `${p.slug}-copy`;
    n = 2;
    while (siblings.some((x) => x.slug === slug)) slug = `${p.slug}-copy-${n++}`;
    const copy: AdminProduct = {
      ...p,
      id: nextId("PRD", siblings, 1000),
      name: `${p.name} (Copy)`,
      sku,
      slug,
      active: false,
      createdAt: DEMO_TODAY,
      unitsSold: 0,
      isBestSeller: false,
      measurements: p.measurements.map((m) => ({ ...m })),
      variants: p.variants?.map((v) => ({ ...v })),
    };
    products.add(copy);
    toast({ title: "Product duplicated (demo)", description: `“${copy.name}” was added as inactive.` });
  };

  const toggleActive = (p: AdminProduct) => {
    products.update(p.id, { active: !p.active });
    toast({ title: p.active ? "Product deactivated" : "Product activated", description: `${p.name} is now ${p.active ? "hidden from" : "visible in"} the store (demo).`, tone: "info" });
  };

  const exportCsv = () => {
    const rows: (string | number)[][] = [["ID", "Name", "SKU", "Category", "MRP", "Selling price", "Wholesale price", "Stock", "Active", "Date added"]];
    filtered.forEach((p) => rows.push([p.id, p.name, p.sku, categoryLabel(p.category), p.mrp, p.price, p.wholesalePrice, p.stock, p.active ? "Yes" : "No", p.createdAt]));
    downloadCsv("products.csv", rows);
    toast({ title: "Products exported (demo)", description: `${filtered.length} rows generated in your browser.`, tone: "info" });
  };

  return (
    <>
      <PageHeader
        title="Products"
        description="Manage your store's products and collections."
        actions={
          <>
            <Button variant="outline" className="h-10 bg-white" onClick={exportCsv}>
              <Download /> Export
            </Button>
            <Button variant="outline" className="h-10 bg-white" onClick={() => setImportOpen(true)}>
              <Upload /> Import
            </Button>
            <Button asChild className="h-10">
              <Link href="/admin/products/new">
                <Plus /> Add product
              </Link>
            </Button>
          </>
        }
      />

      <AdminCard flush>
        <ProductFilters
          value={filters}
          onChange={setFilters}
          categories={topCategories.map((c) => ({ value: c.slug, label: c.name }))}
          collections={collections.map((c) => ({ value: c.id, label: c.name }))}
          resultCount={filtered.length}
        />
        <ProductTable
          products={filtered}
          categoryLabel={categoryLabel}
          onDuplicate={duplicate}
          onToggleActive={toggleActive}
          onDelete={setToDelete}
          empty={
            <EmptyState
              icon={PackageSearch}
              title="No products match"
              description="Try a different search or clear the filters."
              action={
                <Button variant="outline" onClick={() => setFilters(defaultProductFilters)}>
                  Clear filters
                </Button>
              }
            />
          }
        />
      </AdminCard>

      <ImportProductsDialog open={importOpen} onOpenChange={setImportOpen} />

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(v) => !v && setToDelete(null)}
        tone="danger"
        title={`Delete “${toDelete?.name ?? ""}”?`}
        description="This removes the product from the demo catalogue in this browser. “Reset demo data” brings it back."
        confirmLabel="Delete product"
        onConfirm={() => {
          if (!toDelete) return;
          products.remove(toDelete.id);
          toast({ title: "Product deleted (demo)", tone: "danger" });
          setToDelete(null);
        }}
      />
    </>
  );
}
