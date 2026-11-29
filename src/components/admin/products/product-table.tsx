"use client";

import { Copy, ExternalLink, MoreHorizontal, Pencil, Power, Trash2 } from "lucide-react";
import Link from "next/link";
import { AdminImage } from "@/components/admin/common/admin-image";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatCurrency } from "@/lib/admin/format-currency";
import { formatDate } from "@/lib/admin/format-date";
import { discountPercent, stockState, type AdminProduct } from "@/types/admin/product";
import type { ReactNode } from "react";

interface ProductTableProps {
  products: AdminProduct[];
  categoryLabel: (slug: string) => string;
  onDuplicate: (p: AdminProduct) => void;
  onToggleActive: (p: AdminProduct) => void;
  onDelete: (p: AdminProduct) => void;
  empty?: ReactNode;
}

export function ProductTable({ products, categoryLabel, onDuplicate, onToggleActive, onDelete, empty }: ProductTableProps) {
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
      className: "min-w-[14rem]",
      cell: (p) => (
        <div className="min-w-0">
          <Link href={`/admin/products/${p.id}`} className="-my-1.5 block max-w-[18rem] truncate py-1.5 font-medium hover:text-brand-burgundy">
            {p.name}
          </Link>
          <span className="block truncate text-xs text-muted-foreground">{p.subcategory ?? p.fabric}</span>
        </div>
      ),
    },
    { id: "sku", header: "SKU", sortValue: (p) => p.sku, cell: (p) => <span className="whitespace-nowrap text-muted-foreground">{p.sku}</span> },
    { id: "category", header: "Category", sortValue: (p) => p.category, cell: (p) => <span className="whitespace-nowrap">{categoryLabel(p.category)}</span> },
    {
      id: "mrp",
      header: "MRP",
      align: "right",
      sortValue: (p) => p.mrp,
      cell: (p) => <span className="tabular-nums text-muted-foreground line-through decoration-muted-foreground/50">{formatCurrency(p.mrp)}</span>,
    },
    {
      id: "price",
      header: "Selling price",
      align: "right",
      sortValue: (p) => p.price,
      cell: (p) => (
        <div className="tabular-nums">
          <span className="font-medium">{formatCurrency(p.price)}</span>
          <span className="block text-[11px] text-success-fg">{discountPercent(p.mrp, p.price)}% off</span>
        </div>
      ),
    },
    {
      id: "stock",
      header: "Stock",
      sortValue: (p) => p.stock,
      cell: (p) => (
        <div className="flex flex-col items-start gap-1">
          <span className="font-medium tabular-nums">{p.stock}</span>
          <StatusBadge status={stockState(p)} />
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      sortValue: (p) => Number(p.active),
      cell: (p) => <StatusBadge status={p.active ? "active" : "inactive"} />,
    },
    { id: "added", header: "Date added", sortValue: (p) => p.createdAt, cell: (p) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(p.createdAt)}</span> },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (p) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={`Actions for ${p.name}`} className="h-9 w-9">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem asChild className="h-10 cursor-pointer">
              <Link href={`/products/${p.slug}`} target="_blank" rel="noopener">
                <ExternalLink /> View on store
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="h-10 cursor-pointer">
              <Link href={`/admin/products/${p.id}`}>
                <Pencil /> Edit
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="h-10 cursor-pointer" onSelect={() => onDuplicate(p)}>
              <Copy /> Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem className="h-10 cursor-pointer" onSelect={() => onToggleActive(p)}>
              <Power /> {p.active ? "Deactivate" : "Activate"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="h-10 cursor-pointer text-danger-fg focus:text-danger-fg" onSelect={() => onDelete(p)}>
              <Trash2 /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={products}
      getRowId={(p) => p.id}
      caption="Products"
      minWidth={1040}
      defaultSort={{ id: "added", dir: "desc" }}
      empty={empty}
    />
  );
}
