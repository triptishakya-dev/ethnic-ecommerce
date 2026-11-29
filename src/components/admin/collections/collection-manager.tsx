"use client";

import { ArrowDown, ArrowUp, ImageOff, Layers, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { AdminImage } from "@/components/admin/common/admin-image";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { ConfirmDialog } from "@/components/admin/common/confirm-dialog";
import { EmptyState } from "@/components/admin/common/empty-state";
import { PageHeader } from "@/components/admin/common/page-header";
import { SearchInput } from "@/components/admin/common/search-input";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { collectionsDemo } from "@/data/admin/collections";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import type { AdminCollection } from "@/types/admin/catalog";
import { CollectionSheet } from "./collection-sheet";

export function CollectionManager() {
  const { toast } = useAdminToast();
  const collections = useDemoCollection(collectionsDemo);
  const { items: products, update: updateProduct } = useDemoCollection(productsDemo);

  const [query, setQuery] = useState("");
  const [sheet, setSheet] = useState<{ collection?: AdminCollection } | null>(null);
  const [toDelete, setToDelete] = useState<AdminCollection | null>(null);

  const sorted = useMemo(() => [...collections.items].sort((a, b) => a.order - b.order), [collections.items]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sorted.filter((c) => !q || `${c.name} ${c.description}`.toLowerCase().includes(q));
  }, [sorted, query]);

  const countFor = (id: string) => products.filter((p) => p.collections.includes(id)).length;

  const move = (c: AdminCollection, dir: -1 | 1) => {
    const idx = sorted.findIndex((x) => x.id === c.id);
    const other = sorted[idx + dir];
    if (!other) return;
    collections.update(c.id, { order: other.order });
    collections.update(other.id, { order: c.order });
  };

  return (
    <>
      <PageHeader
        title="Collections"
        description="Curate collections such as Festive, Bridal, Silk and Pastel."
        actions={
          <Button className="h-10" onClick={() => setSheet({})}>
            <Plus /> Add collection
          </Button>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search collections…" label="Search collections" className="w-full sm:max-w-xs" />
        <p className="text-xs text-muted-foreground" aria-live="polite">
          <span className="font-semibold tabular-nums text-foreground">{shown.length}</span> collections ·{" "}
          <span className="tabular-nums">{sorted.filter((c) => c.featured).length}</span> featured
        </p>
      </div>

      {shown.length === 0 ? (
        <AdminCard>
          <EmptyState icon={Layers} title="No collections found" description="Try another search, or create a new collection." action={<Button onClick={() => setSheet({})}>Add collection</Button>} />
        </AdminCard>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((c) => {
            const count = countFor(c.id);
            const idx = sorted.findIndex((x) => x.id === c.id);
            return (
              <li key={c.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card">
                <div className="relative aspect-[16/10] bg-muted">
                  {c.image ? <AdminImage src={c.image} alt={`${c.name} cover`} fill sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw" className="object-cover object-top" /> : <div className="flex h-full items-center justify-center text-muted-foreground"><ImageOff className="h-6 w-6" strokeWidth={1.5} /></div>}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-white/95 px-2 py-1 text-[11px] font-semibold tabular-nums text-foreground">#{c.order}</span>
                    {c.featured && (
                      <span className="flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-[11px] font-semibold text-brand-burgundy">
                        <Star className="h-3 w-3 fill-brand-burgundy" /> Featured
                      </span>
                    )}
                    {!c.active && <StatusBadge status="inactive" className="bg-white/95" />}
                  </div>
                  <p className="absolute bottom-3 left-4 right-4 truncate text-lg font-semibold text-white">{c.name}</p>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <p className="line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    <strong className="font-semibold tabular-nums text-foreground">{count}</strong> {count === 1 ? "product" : "products"}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
                    <label className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">Featured</span>
                      <Switch checked={c.featured} onCheckedChange={(v) => collections.update(c.id, { featured: v })} aria-label={`${c.name} featured`} className="data-[state=checked]:bg-brand-burgundy" />
                    </label>
                    <label className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">Active</span>
                      <Switch checked={c.active} onCheckedChange={(v) => collections.update(c.id, { active: v })} aria-label={`${c.name} active`} className="data-[state=checked]:bg-brand-burgundy" />
                    </label>
                  </div>

                  <div className="mt-4 flex items-center gap-1">
                    <Button variant="outline" className="h-9 flex-1" onClick={() => setSheet({ collection: c })}>
                      <Pencil /> Edit
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Move ${c.name} up`} disabled={idx === 0} onClick={() => move(c, -1)}>
                      <ArrowUp />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Move ${c.name} down`} disabled={idx === sorted.length - 1} onClick={() => move(c, 1)}>
                      <ArrowDown />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9 text-danger-fg hover:text-danger-fg" aria-label={`Delete ${c.name}`} onClick={() => setToDelete(c)}>
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <CollectionSheet open={sheet !== null} onOpenChange={(v) => !v && setSheet(null)} collection={sheet?.collection} />

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(v) => !v && setToDelete(null)}
        tone="danger"
        title={`Delete “${toDelete?.name ?? ""}”?`}
        description="Products stay in the catalogue; they're only removed from this collection."
        confirmLabel="Delete collection"
        onConfirm={() => {
          if (!toDelete) return;
          products.filter((p) => p.collections.includes(toDelete.id)).forEach((p) => updateProduct(p.id, { collections: p.collections.filter((x) => x !== toDelete.id) }));
          collections.remove(toDelete.id);
          toast({ title: "Collection deleted (demo)", tone: "danger" });
          setToDelete(null);
        }}
      />
    </>
  );
}
