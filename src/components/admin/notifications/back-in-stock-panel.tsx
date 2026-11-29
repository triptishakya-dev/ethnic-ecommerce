"use client";

import { BellRing, Send } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { SearchInput } from "@/components/admin/common/search-input";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { StockStatus } from "@/components/admin/inventory/stock-status";
import { Button } from "@/components/ui/button";
import { backInStockDemo } from "@/data/admin/notifications";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { formatDate } from "@/lib/admin/format-date";
import type { BackInStockRequest } from "@/types/admin/inventory";

export function BackInStockPanel() {
  const requests = useDemoCollection(backInStockDemo);
  const products = useDemoCollection(productsDemo);
  const { toast } = useAdminToast();
  const [query, setQuery] = useState("");

  const stockOf = (id: string) => products.items.find((p) => p.id === id);
  const available = (r: BackInStockRequest) => (stockOf(r.productId)?.stock ?? 0) > 0;

  const waiting = requests.items.filter((r) => r.status === "waiting");
  const ready = waiting.filter(available);

  const markSent = (list: BackInStockRequest[]) => {
    list.forEach((r) => requests.update(r.id, { status: "sent" }));
    toast({ title: `${list.length} restock notice${list.length === 1 ? "" : "s"} marked as sent (demo)`, description: "No emails are actually sent.", tone: "success" });
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests.items.filter((r) => !q || `${r.name} ${r.email} ${r.productName}`.toLowerCase().includes(q));
  }, [requests.items, query]);

  const columns: Column<BackInStockRequest>[] = [
    {
      id: "product",
      header: "Product",
      sortValue: (r) => r.productName,
      className: "min-w-[13rem]",
      cell: (r) => (
        <Link href={`/admin/products/${r.productId}`} className="-my-1.5 block max-w-[17rem] truncate py-1.5 font-medium hover:text-brand-burgundy">
          {r.productName}
        </Link>
      ),
    },
    {
      id: "stock",
      header: "Stock now",
      sortValue: (r) => stockOf(r.productId)?.stock ?? 0,
      cell: (r) => {
        const p = stockOf(r.productId);
        return p ? (
          <span className="flex items-center gap-2 whitespace-nowrap">
            <span className="tabular-nums">{p.stock}</span>
            <StockStatus product={p} />
          </span>
        ) : (
          "—"
        );
      },
    },
    {
      id: "customer",
      header: "Customer",
      sortValue: (r) => r.name,
      cell: (r) => (
        <div className="min-w-0">
          <p className="whitespace-nowrap">{r.name}</p>
          <p className="max-w-[14rem] truncate text-xs text-muted-foreground">{r.email}</p>
        </div>
      ),
    },
    { id: "date", header: "Requested", sortValue: (r) => r.requestedAt, cell: (r) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(r.requestedAt)}</span> },
    { id: "status", header: "Status", sortValue: (r) => r.status, cell: (r) => <StatusBadge status={r.status} /> },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (r) =>
        r.status === "sent" ? (
          <span className="text-xs text-muted-foreground">—</span>
        ) : (
          <Button size="sm" variant="outline" className="h-9 bg-white" disabled={!available(r)} title={available(r) ? undefined : "Restock the product first"} onClick={() => markSent([r])} aria-label={`Mark notice sent to ${r.name}`}>
            <Send /> Mark sent
          </Button>
        ),
    },
  ];

  return (
    <>
      <div className="grid gap-4 border-b border-border p-4 sm:grid-cols-3 sm:p-5">
        {[
          { label: "Waiting customers", value: waiting.length },
          { label: "Ready to notify", value: ready.length },
          { label: "Products requested", value: new Set(requests.items.map((r) => r.productId)).size },
        ].map((t) => (
          <div key={t.label} className="rounded-lg bg-muted/40 px-4 py-3">
            <p className="text-xs font-medium text-muted-foreground">{t.label}</p>
            <p className="text-xl font-semibold tabular-nums">{t.value}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
        <SearchInput value={query} onChange={setQuery} placeholder="Search customer or product…" label="Search requests" className="sm:max-w-sm sm:flex-1" />
        <Button className="h-10 sm:ml-auto" disabled={ready.length === 0} onClick={() => markSent(ready)}>
          <BellRing /> Mark all ready as sent ({ready.length})
        </Button>
      </div>
      <DataTable columns={columns} data={list} getRowId={(r) => r.id} caption="Back-in-stock requests" minWidth={900} defaultSort={{ id: "date", dir: "desc" }} empty={<EmptyState icon={BellRing} title="No requests" description="Customers who ask to be notified will appear here." />} />
      {ready.length === 0 && waiting.length > 0 && <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-5">Restock a product in Inventory to make its waiting customers ready to notify.</p>}
    </>
  );
}
