"use client";

import { FolderTree, ImageOff, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { AdminImage } from "@/components/admin/common/admin-image";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { ConfirmDialog } from "@/components/admin/common/confirm-dialog";
import { EmptyState } from "@/components/admin/common/empty-state";
import { PageHeader } from "@/components/admin/common/page-header";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { categoriesDemo } from "@/data/admin/categories";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import type { AdminCategoryRecord } from "@/types/admin/catalog";
import { CategoryDialog } from "./category-dialog";

export function CategoryManager() {
  const { toast } = useAdminToast();
  const categories = useDemoCollection(categoriesDemo);
  const { items: products } = useDemoCollection(productsDemo);

  const [dialog, setDialog] = useState<{ category?: AdminCategoryRecord; parentId?: string | null } | null>(null);
  const [toDelete, setToDelete] = useState<AdminCategoryRecord | null>(null);

  const top = useMemo(() => categories.items.filter((c) => c.parentId === null), [categories.items]);
  const childrenOf = (id: string) => categories.items.filter((c) => c.parentId === id);

  const countFor = (c: AdminCategoryRecord): number => {
    if (c.kind === "smart") return products.filter((p) => p.isNewArrival).length;
    if (c.parentId === null) return products.filter((p) => p.category === c.slug).length;
    return products.filter((p) => p.subcategory === c.name).length;
  };

  const tryDelete = (c: AdminCategoryRecord) => {
    const kids = childrenOf(c.id).length;
    const used = countFor(c);
    if (c.kind === "regular" && kids > 0) return toast({ title: "Can't delete yet", description: `Delete or move its ${kids} subcategories first.`, tone: "warning" });
    if (c.kind === "regular" && used > 0) return toast({ title: "Can't delete yet", description: `${used} products still use “${c.name}”. Move them to another category first.`, tone: "warning" });
    setToDelete(c);
  };

  const Row = ({ c, nested }: { c: AdminCategoryRecord; nested?: boolean }) => {
    const count = countFor(c);
    return (
      <div className={`flex flex-wrap items-center gap-x-4 gap-y-3 ${nested ? "py-3 pl-4 pr-4 sm:pl-14" : "p-4 sm:p-5"}`}>
        {!nested && (
          <span className="relative flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
            {c.image ? <AdminImage src={c.image} alt={`${c.name} image`} fill sizes="56px" className="object-cover object-top" /> : <ImageOff className="h-5 w-5" strokeWidth={1.5} />}
          </span>
        )}
        <div className="min-w-0 flex-1 basis-48">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={nested ? "text-sm font-medium" : "text-base font-semibold"}>{c.name}</h3>
            {c.kind === "smart" && <StatusBadge tone="info" dot={false}>Automatic</StatusBadge>}
            {!c.active && <StatusBadge status="inactive" />}
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">/{c.slug}{!nested && c.description ? ` · ${c.description}` : ""}</p>
        </div>
        <span className="text-sm tabular-nums text-muted-foreground">
          <strong className="font-semibold text-foreground">{count}</strong> {count === 1 ? "product" : "products"}
        </span>
        <div className="flex items-center gap-1">
          <Switch
            checked={c.active}
            onCheckedChange={(v) => {
              categories.update(c.id, { active: v });
              toast({ title: `${c.name} ${v ? "activated" : "deactivated"}`, tone: "info" });
            }}
            aria-label={`${c.name} active`}
            className="mr-1 data-[state=checked]:bg-brand-burgundy"
          />
          {!nested && c.kind === "regular" && (
            <Button variant="ghost" size="sm" className="h-9 text-xs" onClick={() => setDialog({ parentId: c.id })}>
              <Plus /> Subcategory
            </Button>
          )}
          <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Edit ${c.name}`} onClick={() => setDialog({ category: c })}>
            <Pencil />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-danger-fg hover:text-danger-fg" aria-label={`Delete ${c.name}`} onClick={() => tryDelete(c)}>
            <Trash2 />
          </Button>
        </div>
      </div>
    );
  };

  return (
    <>
      <PageHeader
        title="Categories"
        description="Organise your catalogue into categories and subcategories."
        actions={
          <Button className="h-10" onClick={() => setDialog({})}>
            <Plus /> Add category
          </Button>
        }
      />

      {top.length === 0 ? (
        <AdminCard>
          <EmptyState icon={FolderTree} title="No categories yet" description="Create your first category to start organising products." action={<Button onClick={() => setDialog({})}>Add category</Button>} />
        </AdminCard>
      ) : (
        <div className="space-y-4">
          {top.map((c) => {
            const kids = childrenOf(c.id);
            return (
              <AdminCard key={c.id} flush>
                <Row c={c} />
                {kids.length > 0 && (
                  <ul className="divide-y divide-border border-t border-border bg-muted/30">
                    {kids.map((k) => (
                      <li key={k.id}>
                        <Row c={k} nested />
                      </li>
                    ))}
                  </ul>
                )}
              </AdminCard>
            );
          })}
        </div>
      )}

      <CategoryDialog open={dialog !== null} onOpenChange={(v) => !v && setDialog(null)} category={dialog?.category} defaultParentId={dialog?.parentId} />

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(v) => !v && setToDelete(null)}
        tone="danger"
        title={`Delete “${toDelete?.name ?? ""}”?`}
        description="This removes the category from the demo data in this browser."
        confirmLabel="Delete category"
        onConfirm={() => {
          if (!toDelete) return;
          categories.remove(toDelete.id);
          toast({ title: "Category deleted (demo)", tone: "danger" });
          setToDelete(null);
        }}
      />
    </>
  );
}
