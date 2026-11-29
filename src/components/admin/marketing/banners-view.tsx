"use client";

import { ArrowDown, ArrowUp, ImageIcon, Monitor, Pencil, Plus, Smartphone, Trash2 } from "lucide-react";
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
import { bannersDemo } from "@/data/admin/marketing";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { nextId } from "@/lib/admin/demo-storage";
import { cn } from "@/lib/utils";
import type { AdminBanner } from "@/types/admin/marketing";
import { BannerDialog } from "./banner-dialog";

type Mode = "desktop" | "mobile";

function Preview({ banner, mode }: { banner: AdminBanner; mode: Mode }) {
  const src = mode === "mobile" ? (banner.mobileImage ?? banner.desktopImage) : banner.desktopImage;
  return (
    <div className={cn("relative overflow-hidden bg-muted", mode === "desktop" ? "aspect-[8/3]" : "mx-auto aspect-[4/5] max-w-[16rem]")}>
      {src ? <AdminImage src={src} alt={`${banner.title} banner, ${mode} preview`} fill sizes="(min-width: 1280px) 700px, 100vw" className="object-cover" /> : <ImageIcon className="absolute inset-0 m-auto h-8 w-8 text-muted-foreground" />}
      <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent" aria-hidden />
      <div className={cn("absolute inset-0 flex flex-col justify-center text-white", mode === "desktop" ? "max-w-[60%] gap-1 p-5" : "justify-end gap-1 p-4")}>
        <p className={cn("font-heading leading-tight", mode === "desktop" ? "text-xl" : "text-lg")}>{banner.title}</p>
        {banner.subtitle && <p className="line-clamp-2 text-xs text-white/85">{banner.subtitle}</p>}
        <span className="mt-1.5 w-fit rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-brand-burgundy">{banner.ctaLabel}</span>
      </div>
    </div>
  );
}

export function BannersView() {
  const banners = useDemoCollection(bannersDemo);
  const { toast } = useAdminToast();
  const [mode, setMode] = useState<Mode>("desktop");
  const [dialog, setDialog] = useState<{ banner?: AdminBanner } | null>(null);
  const [toDelete, setToDelete] = useState<AdminBanner | null>(null);

  const sorted = useMemo(() => [...banners.items].sort((a, b) => a.order - b.order), [banners.items]);

  const save = (data: Omit<AdminBanner, "id" | "order">, id?: string) => {
    if (id) banners.update(id, data);
    else banners.add({ id: nextId("BNR", banners.items, 0), order: Math.max(0, ...banners.items.map((b) => b.order)) + 1, ...data });
    toast({ title: id ? "Banner updated (demo)" : "Banner added (demo)", description: data.title, tone: "success" });
  };

  const move = (b: AdminBanner, dir: -1 | 1) => {
    const i = sorted.findIndex((x) => x.id === b.id);
    const other = sorted[i + dir];
    if (!other) return;
    banners.update(b.id, { order: other.order });
    banners.update(other.id, { order: b.order });
  };

  return (
    <>
      <PageHeader
        title="Homepage Banners"
        description="Manage the hero banners shown at the top of the storefront. Previews are approximate; changes are saved in this browser only."
        actions={
          <Button className="h-10" onClick={() => setDialog({})}>
            <Plus /> Add banner
          </Button>
        }
      />

      <div role="group" aria-label="Preview size" className="mb-5 inline-flex rounded-lg border border-border bg-muted/50 p-0.5">
        {([["desktop", "Desktop", Monitor], ["mobile", "Mobile", Smartphone]] as const).map(([v, label, Icon]) => (
          <button key={v} type="button" aria-pressed={mode === v} onClick={() => setMode(v)} className={cn("flex h-9 items-center gap-2 rounded-md px-3.5 text-sm font-medium transition-colors", mode === v ? "bg-white text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <AdminCard>
          <EmptyState icon={ImageIcon} title="No banners yet" description="Add a banner to feature a collection or offer on the homepage." action={<Button onClick={() => setDialog({})}>Add banner</Button>} />
        </AdminCard>
      ) : (
        <ul className={cn("grid gap-5", mode === "desktop" ? "xl:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3")}>
          {sorted.map((b, i) => (
            <li key={b.id} className="min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-card">
              <Preview banner={b} mode={mode} />
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{b.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      #{i + 1} · links to {b.ctaHref}
                    </p>
                  </div>
                  <StatusBadge status={b.active ? "active" : "inactive"} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <label className="flex items-center gap-2 text-sm">
                    <Switch
                      checked={b.active}
                      className="data-[state=checked]:bg-brand-burgundy"
                      onCheckedChange={(v) => {
                        banners.update(b.id, { active: v });
                        toast({ title: `${b.title} ${v ? "shown" : "hidden"} (demo)`, tone: "info" });
                      }}
                    />
                    Show
                  </label>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Move ${b.title} up`} disabled={i === 0} onClick={() => move(b, -1)}>
                      <ArrowUp />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Move ${b.title} down`} disabled={i === sorted.length - 1} onClick={() => move(b, 1)}>
                      <ArrowDown />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Edit ${b.title}`} onClick={() => setDialog({ banner: b })}>
                      <Pencil />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9 text-danger-fg hover:bg-danger/10 hover:text-danger-fg" aria-label={`Delete ${b.title}`} onClick={() => setToDelete(b)}>
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <BannerDialog state={dialog} onClose={() => setDialog(null)} onSave={save} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(v) => !v && setToDelete(null)}
        tone="danger"
        title={`Delete “${toDelete?.title}”?`}
        description="This only affects demo data in your browser."
        confirmLabel="Delete banner"
        onConfirm={() => {
          if (toDelete) {
            banners.remove(toDelete.id);
            toast({ title: `${toDelete.title} deleted (demo)`, tone: "info" });
          }
          setToDelete(null);
        }}
      />
    </>
  );
}
