"use client";

import { History, PencilLine, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdminImage } from "@/components/admin/common/admin-image";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { Button } from "@/components/ui/button";
import type { AdminProduct } from "@/types/admin/product";
import { StockStatus } from "./stock-status";

interface InventoryTableProps {
  products: AdminProduct[];
  categoryLabel: (slug: string) => string;
  onUpdate: (p: AdminProduct) => void;
  onAdjust: (p: AdminProduct) => void;
  onHistory: (p: AdminProduct) => void;
  empty?: ReactNode;
}

export function InventoryTable({ products, categoryLabel, onUpdate, onAdjust, onHistory, empty }: InventoryTableProps) {
  const columns: Column<AdminProduct>[] = [
    {
      id: "image",
      header: "Image",
      className: "w-16",
      cell: (p) => (
        <span className="relative block h-14 w-11 overflow-hidden rounded-lg bg-muted">
          <AdminImage src={p.images[0]} alt={`${p.name} thumbnail`} fill sizes="44px" className="object-cover object-top" />
        </span>
      ),
    },
    {
      id: "name",
      header: "Product",
      sortValue: (p) => p.name,
      className: "min-w-[13rem]",
      cell: (p) => (
        <div className="min-w-0">
          <Link href={`/admin/products/${p.id}`} className="-my-1.5 block max-w-[17rem] truncate py-1.5 font-medium hover:text-brand-burgundy">
            {p.name}
          </Link>
          {!p.active && <span className="text-xs text-muted-foreground">Inactive</span>}
          {p.variants && p.variants.length > 0 && <span className="text-xs text-muted-foreground"> {p.variants.length} variants</span>}
        </div>
      ),
    },
    { id: "sku", header: "SKU", sortValue: (p) => p.sku, cell: (p) => <span className="whitespace-nowrap text-muted-foreground">{p.sku}</span> },
    { id: "category", header: "Category", sortValue: (p) => p.category, cell: (p) => <span className="whitespace-nowrap">{categoryLabel(p.category)}</span> },
    {
      id: "qty",
      header: "Available",
      align: "right",
      sortValue: (p) => p.stock,
      cell: (p) => <span className="text-base font-semibold tabular-nums">{p.stock}</span>,
    },
    {
      id: "threshold",
      header: "Low-stock threshold",
      align: "right",
      sortValue: (p) => p.lowStockThreshold,
      cell: (p) => <span className="tabular-nums text-muted-foreground">{p.lowStockThreshold}</span>,
    },
    {
      id: "status",
      header: "Stock status",
      sortValue: (p) => (p.stock <= 0 ? 0 : p.stock <= p.lowStockThreshold ? 1 : 2),
      cell: (p) => <StockStatus product={p} />,
    },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (p) => {
        const hasVariants = Boolean(p.variants?.length);
        return (
          <div className="flex justify-end gap-1">
            <Button variant="outline" size="sm" className="h-9 bg-white" onClick={() => onUpdate(p)} disabled={hasVariants} title={hasVariants ? "Stock comes from variants — edit the product" : undefined}>
              <PencilLine /> <span className="hidden xl:inline">Update</span>
              <span className="sr-only xl:hidden">Update stock for {p.name}</span>
            </Button>
            <Button variant="outline" size="sm" className="h-9 bg-white" onClick={() => onAdjust(p)} disabled={hasVariants} title={hasVariants ? "Stock comes from variants — edit the product" : undefined}>
              <SlidersHorizontal /> <span className="hidden xl:inline">Adjust</span>
              <span className="sr-only xl:hidden">Adjust stock for {p.name}</span>
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`View stock history for ${p.name}`} onClick={() => onHistory(p)}>
              <History />
            </Button>
          </div>
        );
      },
    },
  ];

  return <DataTable columns={columns} data={products} getRowId={(p) => p.id} caption="Inventory" minWidth={900} defaultSort={{ id: "status", dir: "asc" }} empty={empty} />;
}
