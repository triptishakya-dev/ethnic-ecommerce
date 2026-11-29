"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PackageSearch, Pencil } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AdminImage } from "@/components/admin/common/admin-image";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { adminField, Field } from "@/components/admin/common/form-controls";
import { SearchInput } from "@/components/admin/common/search-input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { formatCurrency } from "@/lib/admin/format-currency";
import type { AdminProduct } from "@/types/admin/product";

const makeSchema = (retail: number) =>
  z.object({
    wholesalePrice: z.number({ error: "Enter the wholesale price" }).positive("Must be above 0").lt(retail, `Must be below the retail price (${formatCurrency(retail)})`),
    wholesaleMinQty: z.number({ error: "Enter a minimum quantity" }).int("Use a whole number").min(1, "Minimum is 1").max(1000, "Maximum is 1,000"),
  });
type Values = z.infer<ReturnType<typeof makeSchema>>;

function PricingForm({ product, onClose, onSave }: { product: AdminProduct; onClose: () => void; onSave: (v: Values) => void }) {
  const { register, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(makeSchema(product.price)),
    defaultValues: { wholesalePrice: product.wholesalePrice, wholesaleMinQty: product.wholesaleMinQty },
  });
  const { errors } = formState;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => {
        onSave(v);
        onClose();
      })}
    >
      <DialogHeader>
        <DialogTitle>Wholesale pricing</DialogTitle>
        <DialogDescription>
          {product.name} · retail price {formatCurrency(product.price)} (GST included)
        </DialogDescription>
      </DialogHeader>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Wholesale price (₹)" htmlFor="ws-price" required error={errors.wholesalePrice?.message}>
          <input id="ws-price" type="number" inputMode="decimal" min={0} step="any" autoFocus {...register("wholesalePrice", { valueAsNumber: true })} aria-invalid={errors.wholesalePrice ? true : undefined} className={adminField} />
        </Field>
        <Field label="Minimum quantity" htmlFor="ws-qty" required error={errors.wholesaleMinQty?.message}>
          <input id="ws-qty" type="number" inputMode="numeric" min={1} {...register("wholesaleMinQty", { valueAsNumber: true })} aria-invalid={errors.wholesaleMinQty ? true : undefined} className={adminField} />
        </Field>
      </div>
      <DialogFooter className="mt-6 gap-2 sm:gap-2">
        <Button type="button" variant="outline" className="h-10" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" className="h-10">
          Save pricing
        </Button>
      </DialogFooter>
    </form>
  );
}

export function PricingPanel() {
  const products = useDemoCollection(productsDemo);
  const { toast } = useAdminToast();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<AdminProduct | null>(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.items.filter((p) => !q || `${p.name} ${p.sku}`.toLowerCase().includes(q));
  }, [products.items, query]);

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
          <p className="max-w-[17rem] truncate font-medium">{p.name}</p>
          <p className="text-xs text-muted-foreground">{p.sku}</p>
        </div>
      ),
    },
    { id: "retail", header: "Retail price", align: "right", sortValue: (p) => p.price, cell: (p) => <span className="tabular-nums">{formatCurrency(p.price)}</span> },
    { id: "wholesale", header: "Wholesale price", align: "right", sortValue: (p) => p.wholesalePrice, cell: (p) => <span className="font-semibold tabular-nums">{formatCurrency(p.wholesalePrice)}</span> },
    {
      id: "off",
      header: "Below retail",
      align: "right",
      sortValue: (p) => 1 - p.wholesalePrice / p.price,
      cell: (p) => <span className="tabular-nums text-muted-foreground">{Math.round((1 - p.wholesalePrice / p.price) * 100)}%</span>,
    },
    { id: "min", header: "Min. qty", align: "right", sortValue: (p) => p.wholesaleMinQty, cell: (p) => <span className="tabular-nums">{p.wholesaleMinQty}</span> },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (p) => (
        <Button size="sm" variant="outline" className="h-9 bg-white" onClick={() => setEditing(p)} aria-label={`Edit wholesale pricing for ${p.name}`}>
          <Pencil /> Edit
        </Button>
      ),
    },
  ];

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
        <SearchInput value={query} onChange={setQuery} placeholder="Search product or SKU…" label="Search products" className="sm:max-w-sm sm:flex-1" />
        <p className="text-xs text-muted-foreground sm:ml-auto" aria-live="polite">
          <span className="font-semibold tabular-nums text-foreground">{list.length}</span> products
        </p>
      </div>
      <DataTable columns={columns} data={list} getRowId={(p) => p.id} caption="Wholesale pricing" minWidth={860} defaultSort={{ id: "name", dir: "asc" }} empty={<EmptyState icon={PackageSearch} title="No products found" description="Try another search." />} />

      <Dialog open={Boolean(editing)} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md">
          {editing && (
            <PricingForm
              key={editing.id}
              product={editing}
              onClose={() => setEditing(null)}
              onSave={(v) => {
                products.update(editing.id, v);
                toast({ title: "Wholesale pricing saved (demo)", description: `${editing.name}: ${formatCurrency(v.wholesalePrice)}, min ${v.wholesaleMinQty}`, tone: "success" });
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
