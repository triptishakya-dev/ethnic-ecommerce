"use client";

import { AlertTriangle, Boxes, CheckCircle2, PackageSearch, PackageX, Layers } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { EmptyState } from "@/components/admin/common/empty-state";
import { PageHeader } from "@/components/admin/common/page-header";
import { SearchInput } from "@/components/admin/common/search-input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { categoriesDemo } from "@/data/admin/categories";
import { stockHistoryDemo } from "@/data/admin/inventory";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { DEMO_TODAY } from "@/lib/admin/constants";
import { nextId } from "@/lib/admin/demo-storage";
import { formatNumber } from "@/lib/admin/format-currency";
import { cn } from "@/lib/utils";
import { STOCK_REASON_LABEL, type StockReason } from "@/types/admin/inventory";
import { stockState, type AdminProduct, type StockState } from "@/types/admin/product";
import { InventoryTable } from "./inventory-table";
import { AdjustStockDialog, UpdateStockDialog } from "./stock-dialogs";
import { StockHistorySheet } from "./stock-history-sheet";

type Filter = "all" | StockState;

function Tile({ icon: Icon, label, value, tone, active, onClick }: { icon: typeof Boxes; label: string; value: string; tone: "rose" | "success" | "warning" | "danger"; active?: boolean; onClick?: () => void }) {
  const toneCls = { rose: "bg-brand-rose/14 text-brand-burgundy", success: "bg-success/12 text-success-fg", warning: "bg-warning/18 text-warning-fg", danger: "bg-danger/12 text-danger-fg" }[tone];
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      {...(onClick ? { type: "button" as const, onClick, "aria-pressed": active } : {})}
      className={cn("flex w-full items-center gap-4 rounded-xl border bg-card p-4 text-left shadow-card transition-shadow sm:p-5", onClick && "hover:shadow-pop", active ? "border-brand-burgundy ring-1 ring-brand-burgundy/30" : "border-border")}
    >
      <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", toneCls)}>
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </span>
      <span>
        <span className="block text-[13px] font-medium text-muted-foreground">{label}</span>
        <span className="block text-2xl font-semibold tabular-nums leading-tight">{value}</span>
      </span>
    </Comp>
  );
}

export function InventoryView() {
  const { toast } = useAdminToast();
  const products = useDemoCollection(productsDemo);
  const history = useDemoCollection(stockHistoryDemo);
  const { items: categories } = useDemoCollection(categoriesDemo);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [filter, setFilter] = useState<Filter>("all");
  const [updating, setUpdating] = useState<AdminProduct | null>(null);
  const [adjusting, setAdjusting] = useState<AdminProduct | null>(null);
  const [viewing, setViewing] = useState<AdminProduct | null>(null);

  const topCategories = useMemo(() => categories.filter((c) => c.parentId === null && c.kind === "regular"), [categories]);
  const categoryLabel = (slug: string) => topCategories.find((c) => c.slug === slug)?.name ?? slug;

  const stats = useMemo(() => {
    const list = products.items;
    return {
      units: list.reduce((s, p) => s + p.stock, 0),
      inStock: list.filter((p) => stockState(p) === "in-stock").length,
      low: list.filter((p) => stockState(p) === "low-stock").length,
      out: list.filter((p) => stockState(p) === "out-of-stock").length,
    };
  }, [products.items]);

  const lowList = useMemo(() => products.items.filter((p) => stockState(p) === "low-stock"), [products.items]);
  const outList = useMemo(() => products.items.filter((p) => stockState(p) === "out-of-stock"), [products.items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.items.filter((p) => {
      if (q && !`${p.name} ${p.sku}`.toLowerCase().includes(q)) return false;
      if (category !== "all" && p.category !== category) return false;
      if (filter !== "all" && stockState(p) !== filter) return false;
      return true;
    });
  }, [products.items, query, category, filter]);

  const apply = (p: AdminProduct, newQty: number, reason: StockReason, note?: string) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    products.update(p.id, { stock: newQty });
    history.add({
      id: nextId("MOV", history.items, 0),
      productId: p.id,
      at: `${DEMO_TODAY}T${pad(now.getHours())}:${pad(now.getMinutes())}:00Z`,
      delta: newQty - p.stock,
      balance: newQty,
      reason,
      note,
      by: "Admin",
    });
    const state = stockState({ stock: newQty, lowStockThreshold: p.lowStockThreshold });
    toast({
      title: "Stock updated (demo)",
      description: `${p.name}: ${p.stock} → ${newQty} (${STOCK_REASON_LABEL[reason].toLowerCase()})`,
      tone: state === "out-of-stock" ? "danger" : state === "low-stock" ? "warning" : "success",
    });
  };

  const tiles: { key: Filter; label: string; value: string; icon: typeof Boxes; tone: "rose" | "success" | "warning" | "danger" }[] = [
    { key: "all", label: "Total stock units", value: formatNumber(stats.units), icon: Boxes, tone: "rose" },
    { key: "in-stock", label: "In stock products", value: formatNumber(stats.inStock), icon: CheckCircle2, tone: "success" },
    { key: "low-stock", label: "Low stock products", value: formatNumber(stats.low), icon: AlertTriangle, tone: "warning" },
    { key: "out-of-stock", label: "Out of stock products", value: formatNumber(stats.out), icon: PackageX, tone: "danger" },
  ];

  return (
    <>
      <PageHeader title="Inventory" description="Track stock levels, adjust quantities and review stock history." />

      <section aria-label="Inventory summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <Tile key={t.key} icon={t.icon} label={t.label} value={t.value} tone={t.tone} active={filter === t.key && t.key !== "all"} onClick={() => setFilter(filter === t.key ? "all" : t.key)} />
        ))}
      </section>

      {(outList.length > 0 || lowList.length > 0) && (
        <div className="mt-5 space-y-3" role="region" aria-label="Stock alerts">
          {outList.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-danger/30 bg-danger/8 px-4 py-3 text-sm">
              <PackageX className="h-5 w-5 shrink-0 text-danger-fg" />
              <p className="min-w-0 flex-1 text-foreground">
                <strong className="font-semibold">{outList.length} out of stock:</strong> {outList.slice(0, 3).map((p) => p.name).join(", ")}
                {outList.length > 3 && ` and ${outList.length - 3} more`}
              </p>
              <Button variant="outline" size="sm" className="h-9 bg-white" onClick={() => setFilter("out-of-stock")}>
                Show
              </Button>
            </div>
          )}
          {lowList.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
              <AlertTriangle className="h-5 w-5 shrink-0 text-warning-fg" />
              <p className="min-w-0 flex-1 text-foreground">
                <strong className="font-semibold">{lowList.length} running low:</strong> {lowList.slice(0, 3).map((p) => `${p.name} (${p.stock})`).join(", ")}
                {lowList.length > 3 && ` and ${lowList.length - 3} more`}
              </p>
              <Button variant="outline" size="sm" className="h-9 bg-white" onClick={() => setFilter("low-stock")}>
                Show
              </Button>
            </div>
          )}
        </div>
      )}

      <AdminCard flush className="mt-6">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:p-5 xl:flex-row xl:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder="Search by product or SKU…" label="Search inventory" className="xl:max-w-sm xl:flex-1" />
          <div className="flex flex-wrap gap-2">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger aria-label="Category" className="h-10 w-full bg-white sm:w-auto sm:min-w-[10rem]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {topCategories.map((c) => (
                  <SelectItem key={c.id} value={c.slug}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div role="group" aria-label="Stock status" className="inline-flex rounded-lg border border-border bg-muted/50 p-0.5">
              {([["all", "All"], ["in-stock", "In stock"], ["low-stock", "Low"], ["out-of-stock", "Out"]] as const).map(([v, label]) => (
                <button key={v} type="button" aria-pressed={filter === v} onClick={() => setFilter(v)} className={cn("h-9 rounded-md px-3 text-xs font-medium transition-colors", filter === v ? "bg-white text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted-foreground xl:ml-auto" aria-live="polite">
            <span className="font-semibold tabular-nums text-foreground">{filtered.length}</span> products
          </p>
        </div>
        <InventoryTable
          products={filtered}
          categoryLabel={categoryLabel}
          onUpdate={setUpdating}
          onAdjust={setAdjusting}
          onHistory={setViewing}
          empty={
            <EmptyState
              icon={filter === "all" ? Layers : PackageSearch}
              title="No products match"
              description="Try another search or status."
              action={
                <Button variant="outline" onClick={() => { setQuery(""); setCategory("all"); setFilter("all"); }}>
                  Clear filters
                </Button>
              }
            />
          }
        />
      </AdminCard>

      <UpdateStockDialog product={updating} onClose={() => setUpdating(null)} onApply={apply} />
      <AdjustStockDialog product={adjusting} onClose={() => setAdjusting(null)} onApply={apply} />
      <StockHistorySheet product={viewing} onClose={() => setViewing(null)} />
    </>
  );
}
