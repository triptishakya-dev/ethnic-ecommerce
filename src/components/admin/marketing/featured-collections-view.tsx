"use client";

import { ArrowDown, ArrowUp, Plus, Star, TriangleAlert, X } from "lucide-react";
import { useMemo } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { AdminImage } from "@/components/admin/common/admin-image";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { EmptyState } from "@/components/admin/common/empty-state";
import { PageHeader } from "@/components/admin/common/page-header";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { Button } from "@/components/ui/button";
import { collectionsDemo } from "@/data/admin/collections";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import type { AdminCollection } from "@/types/admin/catalog";

const rank = (c: AdminCollection) => c.featuredOrder ?? c.order;

function Thumb({ c, className }: { c: AdminCollection; className: string }) {
  return (
    <span className={`relative block shrink-0 overflow-hidden rounded-lg bg-muted ${className}`}>
      {c.image && <AdminImage src={c.image} alt="" fill sizes="96px" className="object-cover object-top" />}
    </span>
  );
}

export function FeaturedCollectionsView() {
  const collections = useDemoCollection(collectionsDemo);
  const products = useDemoCollection(productsDemo);
  const { toast } = useAdminToast();

  const featured = useMemo(() => collections.items.filter((c) => c.featured).sort((a, b) => rank(a) - rank(b)), [collections.items]);
  const available = useMemo(() => collections.items.filter((c) => !c.featured).sort((a, b) => a.order - b.order), [collections.items]);
  const live = featured.filter((c) => c.active);
  const countFor = (id: string) => products.items.filter((p) => p.collections.includes(id) && p.active).length;

  const add = (c: AdminCollection) => {
    collections.update(c.id, { featured: true, featuredOrder: Math.max(0, ...featured.map(rank)) + 1 });
    toast({ title: `${c.name} featured (demo)`, tone: "success" });
  };
  const remove = (c: AdminCollection) => {
    collections.update(c.id, { featured: false });
    toast({ title: `${c.name} removed from the homepage (demo)`, tone: "info" });
  };
  const move = (c: AdminCollection, dir: -1 | 1) => {
    const i = featured.findIndex((x) => x.id === c.id);
    const other = featured[i + dir];
    if (!other) return;
    // Give every featured item a clean position, then swap the two.
    const ids = featured.map((x) => x.id);
    [ids[i], ids[i + dir]] = [ids[i + dir], ids[i]];
    ids.forEach((id, pos) => collections.update(id, { featuredOrder: pos + 1 }));
  };

  return (
    <>
      <PageHeader title="Featured Collections" description="Choose which collections appear on the homepage and in what order. Saved in this browser only (demo)." />

      <AdminCard title="Homepage preview" description={`${live.length} live collection${live.length === 1 ? "" : "s"}, in display order`} className="mb-6">
        {live.length === 0 ? (
          <p className="text-sm text-muted-foreground">No live featured collections — the homepage section would be hidden.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {live.map((c) => (
              <li key={c.id} className="min-w-0">
                <span className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                  {c.image && <AdminImage src={c.image} alt={`${c.name} preview`} fill sizes="(min-width: 1280px) 200px, 45vw" className="object-cover" />}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" aria-hidden />
                  <span className="absolute inset-x-0 bottom-0 p-2.5 text-sm font-medium leading-tight text-white">{c.name}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </AdminCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <AdminCard title={`Featured (${featured.length})`} description="Shown on the homepage, top to bottom." flush>
          {featured.length === 0 ? (
            <EmptyState icon={Star} title="Nothing featured" description="Add a collection from the list." />
          ) : (
            <ul className="divide-y divide-border">
              {featured.map((c, i) => (
                <li key={c.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                  <span className="w-5 text-center text-sm font-semibold tabular-nums text-muted-foreground">{i + 1}</span>
                  <Thumb c={c} className="h-14 w-11" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{countFor(c.id)} live products</p>
                    {!c.active && (
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-warning-fg">
                        <TriangleAlert className="h-3.5 w-3.5" /> Inactive — hidden on the storefront
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0">
                    <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Move ${c.name} up`} disabled={i === 0} onClick={() => move(c, -1)}>
                      <ArrowUp />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Move ${c.name} down`} disabled={i === featured.length - 1} onClick={() => move(c, 1)}>
                      <ArrowDown />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Remove ${c.name} from homepage`} onClick={() => remove(c)}>
                      <X />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>

        <AdminCard title={`Available (${available.length})`} description="Not shown on the homepage yet." flush>
          {available.length === 0 ? (
            <EmptyState icon={Star} title="All collections are featured" />
          ) : (
            <ul className="divide-y divide-border">
              {available.map((c) => (
                <li key={c.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                  <Thumb c={c} className="h-14 w-11" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{countFor(c.id)} live products</p>
                  </div>
                  {!c.active && <StatusBadge status="inactive" />}
                  <Button variant="outline" size="sm" className="h-9 bg-white" onClick={() => add(c)} aria-label={`Feature ${c.name}`}>
                    <Plus /> Feature
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>
      </div>
    </>
  );
}
