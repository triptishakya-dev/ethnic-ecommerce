"use client";

import { Banknote, CircleDollarSign, Clock3, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { PageHeader } from "@/components/admin/common/page-header";
import { SearchInput } from "@/components/admin/common/search-input";
import { StatusBadge, statusLabel } from "@/components/admin/common/status-badge";
import { Button } from "@/components/ui/button";
import { refundsDemo } from "@/data/admin/refunds";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { formatCurrency } from "@/lib/admin/format-currency";
import { formatDate } from "@/lib/admin/format-date";
import type { RefundRecord, RefundStatus } from "@/types/admin/sales";
import { StatusTabs } from "./status-tabs";

type Tab = "all" | RefundStatus;
const STATUSES: RefundStatus[] = ["pending", "processing", "completed", "failed"];
const SOURCE: Record<RefundRecord["source"], string> = { cancellation: "Cancellation", return: "Return", manual: "Manual" };

export function RefundsView() {
  const refunds = useDemoCollection(refundsDemo);
  const { toast } = useAdminToast();
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");

  const set = (r: RefundRecord, status: RefundStatus) => {
    refunds.update(r.id, { status });
    toast({ title: `Refund ${r.id}: ${statusLabel(status).toLowerCase()} (demo)`, description: "No money moves — this is a simulated status.", tone: status === "failed" ? "danger" : "success" });
  };

  const sum = (s: RefundStatus[]) => refunds.items.filter((r) => s.includes(r.status)).reduce((t, r) => t + r.amount, 0);
  const tiles = [
    { label: "Refunded", value: formatCurrency(sum(["completed"])), icon: CircleDollarSign, cls: "bg-success/12 text-success-fg" },
    { label: "In progress", value: formatCurrency(sum(["pending", "processing"])), icon: Clock3, cls: "bg-warning/18 text-warning-fg" },
    { label: "Failed", value: formatCurrency(sum(["failed"])), icon: TriangleAlert, cls: "bg-danger/12 text-danger-fg" },
  ];

  const tabs = [{ key: "all" as Tab, label: "All", count: refunds.items.length }, ...STATUSES.map((s) => ({ key: s as Tab, label: statusLabel(s), count: refunds.items.filter((r) => r.status === s).length }))];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    return refunds.items.filter((r) => (tab === "all" || r.status === tab) && (!q || `${r.id} ${r.orderId} ${r.customerName}`.toLowerCase().includes(q)));
  }, [refunds.items, tab, query]);

  const columns: Column<RefundRecord>[] = [
    { id: "id", header: "Refund", sortValue: (r) => r.id, cell: (r) => <span className="whitespace-nowrap font-semibold tabular-nums">{r.id}</span> },
    {
      id: "order",
      header: "Order",
      sortValue: (r) => r.orderId,
      cell: (r) => (
        <Link href={`/admin/orders/${r.orderId}`} className="-my-1.5 block py-1.5 font-medium tabular-nums hover:text-brand-burgundy">
          #{r.orderId}
        </Link>
      ),
    },
    { id: "customer", header: "Customer", sortValue: (r) => r.customerName, cell: (r) => <span className="whitespace-nowrap">{r.customerName}</span> },
    { id: "amount", header: "Amount", align: "right", sortValue: (r) => r.amount, cell: (r) => <span className="font-semibold tabular-nums">{formatCurrency(r.amount)}</span> },
    { id: "method", header: "Method", sortValue: (r) => r.method, cell: (r) => <span className="whitespace-nowrap">{r.method}</span> },
    { id: "source", header: "Source", sortValue: (r) => r.source, cell: (r) => <span className="text-muted-foreground">{SOURCE[r.source]}</span> },
    { id: "date", header: "Created", sortValue: (r) => r.createdAt, cell: (r) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(r.createdAt)}</span> },
    { id: "status", header: "Status", sortValue: (r) => r.status, cell: (r) => <StatusBadge status={r.status} /> },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (r) => {
        if (r.status === "completed") return <span className="text-xs text-muted-foreground">—</span>;
        return (
          <div className="flex justify-end gap-1.5">
            {r.status === "pending" && (
              <Button size="sm" className="h-9 whitespace-nowrap" onClick={() => set(r, "processing")} aria-label={`Start processing refund ${r.id}`}>
                Start processing
              </Button>
            )}
            {r.status === "processing" && (
              <>
                <Button size="sm" className="h-9 whitespace-nowrap" onClick={() => set(r, "completed")} aria-label={`Mark refund ${r.id} completed`}>
                  Mark completed
                </Button>
                <Button size="sm" variant="outline" className="h-9 bg-white" onClick={() => set(r, "failed")} aria-label={`Mark refund ${r.id} failed`}>
                  Failed
                </Button>
              </>
            )}
            {r.status === "failed" && (
              <Button size="sm" variant="outline" className="h-9 bg-white" onClick={() => set(r, "processing")} aria-label={`Retry refund ${r.id}`}>
                Retry
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <PageHeader title="Refunds" description="Track refunds from cancellations, returns and manual adjustments. Statuses are simulated — no payments are processed." />

      <section aria-label="Refund summary" className="mb-6 grid gap-4 sm:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-card sm:p-5">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${t.cls}`}>
              <t.icon className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <span>
              <span className="block text-[13px] font-medium text-muted-foreground">{t.label}</span>
              <span className="block text-2xl font-semibold tabular-nums leading-tight">{t.value}</span>
            </span>
          </div>
        ))}
      </section>

      <AdminCard flush>
        <StatusTabs tabs={tabs} value={tab} onChange={setTab} label="Refund status" />
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
          <SearchInput value={query} onChange={setQuery} placeholder="Search refund, order or customer…" label="Search refunds" className="sm:max-w-sm sm:flex-1" />
          <p className="text-xs text-muted-foreground sm:ml-auto" aria-live="polite">
            <span className="font-semibold tabular-nums text-foreground">{filtered.length}</span> refunds
          </p>
        </div>
        <DataTable
          columns={columns}
          data={filtered}
          getRowId={(r) => r.id}
          caption="Refunds"
          minWidth={1040}
          defaultSort={{ id: "date", dir: "desc" }}
          empty={<EmptyState icon={Banknote} title="No refunds" description="Nothing matches this status or search." />}
        />
      </AdminCard>
    </>
  );
}
