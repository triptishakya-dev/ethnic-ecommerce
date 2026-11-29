"use client";

import { Eye, FileText, Printer } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { PageHeader } from "@/components/admin/common/page-header";
import { SearchInput } from "@/components/admin/common/search-input";
import { StatusBadge, statusLabel } from "@/components/admin/common/status-badge";
import { StatusTabs } from "@/components/admin/sales/status-tabs";
import { Button } from "@/components/ui/button";
import { ordersDemo } from "@/data/admin/orders";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { formatCurrency } from "@/lib/admin/format-currency";
import { formatDate } from "@/lib/admin/format-date";
import { buildInvoiceList } from "@/lib/admin/invoice";
import type { Invoice, InvoiceStatus } from "@/types/admin/sales";
import { GstConfigCard } from "./gst-config-card";
import { InvoiceDialog } from "./invoice-dialog";

type Tab = "all" | InvoiceStatus;
const STATUSES: InvoiceStatus[] = ["paid", "issued", "void"];

export function InvoicesView() {
  const orders = useDemoCollection(ordersDemo);
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Invoice | null>(null);

  const invoices = useMemo(() => buildInvoiceList(orders.items), [orders.items]);

  const tabs = [{ key: "all" as Tab, label: "All", count: invoices.length }, ...STATUSES.map((s) => ({ key: s as Tab, label: s === "issued" ? "Payment due" : statusLabel(s), count: invoices.filter((i) => i.status === s).length }))];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    return invoices.filter((i) => (tab === "all" || i.status === tab) && (!q || `${i.number} ${i.orderId} ${i.customerName}`.toLowerCase().includes(q)));
  }, [invoices, tab, query]);

  const live = invoices.filter((i) => i.status !== "void");
  const stats = [
    { label: "Invoices", value: String(invoices.length) },
    { label: "Invoiced value", value: formatCurrency(live.reduce((s, i) => s + i.total, 0)) },
    { label: "GST included", value: formatCurrency(live.reduce((s, i) => s + i.gst, 0)) },
    { label: "Payment due", value: formatCurrency(invoices.filter((i) => i.status === "issued").reduce((s, i) => s + i.total, 0)) },
  ];

  const orderFor = (i: Invoice) => orders.items.find((o) => o.id === i.orderId);

  const columns: Column<Invoice>[] = [
    { id: "number", header: "Invoice", sortValue: (i) => i.number, cell: (i) => <span className="whitespace-nowrap font-semibold tabular-nums">{i.number}</span> },
    {
      id: "order",
      header: "Order",
      sortValue: (i) => i.orderId,
      cell: (i) => (
        <Link href={`/admin/orders/${i.orderId}`} className="-my-1.5 block py-1.5 font-medium tabular-nums hover:text-brand-burgundy">
          #{i.orderId}
        </Link>
      ),
    },
    { id: "customer", header: "Customer", sortValue: (i) => i.customerName, cell: (i) => <span className="whitespace-nowrap">{i.customerName}</span> },
    { id: "date", header: "Date", sortValue: (i) => i.date, cell: (i) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(i.date)}</span> },
    { id: "tax", header: "Tax type", cell: (i) => <span className="whitespace-nowrap text-muted-foreground">{i.interState ? "IGST" : "CGST + SGST"}</span> },
    { id: "gst", header: "GST", align: "right", sortValue: (i) => i.gst, cell: (i) => <span className="tabular-nums text-muted-foreground">{formatCurrency(i.gst)}</span> },
    { id: "total", header: "Total", align: "right", sortValue: (i) => i.total, cell: (i) => <span className="font-semibold tabular-nums">{formatCurrency(i.total)}</span> },
    { id: "status", header: "Status", sortValue: (i) => i.status, cell: (i) => <StatusBadge status={i.status} /> },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (i) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Preview invoice ${i.number}`} onClick={() => setOpen(i)}>
            <Eye />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Print invoice ${i.number}`} title="Opens the preview with a Print button" onClick={() => setOpen(i)}>
            <Printer />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Invoices" description="GST invoices generated from orders. Preview and print them with your browser (demo — not a tax document)." />

      <section aria-label="Invoice summary" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4 shadow-card sm:p-5">
            <p className="text-[13px] font-medium text-muted-foreground">{s.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{s.value}</p>
          </div>
        ))}
      </section>

      <AdminCard flush>
        <StatusTabs tabs={tabs} value={tab} onChange={setTab} label="Invoice status" />
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
          <SearchInput value={query} onChange={setQuery} placeholder="Search invoice, order or customer…" label="Search invoices" className="sm:max-w-sm sm:flex-1" />
          <p className="text-xs text-muted-foreground sm:ml-auto" aria-live="polite">
            <span className="font-semibold tabular-nums text-foreground">{filtered.length}</span> invoices
          </p>
        </div>
        <DataTable
          columns={columns}
          data={filtered}
          getRowId={(i) => i.number}
          caption="Invoices"
          minWidth={1000}
          defaultSort={{ id: "date", dir: "desc" }}
          empty={<EmptyState icon={FileText} title="No invoices" description="Nothing matches this status or search." />}
        />
      </AdminCard>

      <div className="mt-6">
        <GstConfigCard />
      </div>

      <InvoiceDialog invoice={open} order={open ? orderFor(open) : undefined} onClose={() => setOpen(null)} />
    </>
  );
}
