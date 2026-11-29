"use client";

import { PackageSearch, ShoppingBag } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { inRange, rangeForPreset, type DatePreset, type DateRange } from "@/components/admin/common/date-filter";
import { EmptyState } from "@/components/admin/common/empty-state";
import { PageHeader } from "@/components/admin/common/page-header";
import { SearchInput } from "@/components/admin/common/search-input";
import { statusLabel } from "@/components/admin/common/status-badge";
import { InvoiceDialog } from "@/components/admin/invoices/invoice-dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { buildInvoiceList } from "@/lib/admin/invoice";
import { cn } from "@/lib/utils";
import { ORDER_STATUSES, type AdminOrder, type OrderStatus, type PaymentStatus } from "@/types/admin/order";
import { OrderTable } from "./order-table";
import { useOrderActions } from "./use-order-actions";

type Tab = "all" | OrderStatus;

const dateInput = "h-10 rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus:border-brand-rose";
const trigger = "h-10 w-full bg-white sm:w-auto sm:min-w-[9.5rem]";

export function OrdersView() {
  const { orders, changeStatus } = useOrderActions();

  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [range, setRange] = useState<DateRange | null>(null);
  const [payment, setPayment] = useState<"all" | PaymentStatus>("all");
  const [channel, setChannel] = useState<"all" | "retail" | "wholesale">("all");
  const [printing, setPrinting] = useState<AdminOrder | null>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: orders.items.length };
    ORDER_STATUSES.forEach((s) => {
      map[s] = orders.items.filter((o) => o.status === s).length;
    });
    return map;
  }, [orders.items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    return orders.items.filter((o) => {
      if (tab !== "all" && o.status !== tab) return false;
      if (payment !== "all" && o.paymentStatus !== payment) return false;
      if (channel !== "all" && o.channel !== channel) return false;
      if (range && !inRange(o.createdAt, range)) return false;
      if (q && !`${o.id} ${o.customerName} ${o.customerEmail}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [orders.items, tab, payment, channel, range, query]);

  const invoices = useMemo(() => buildInvoiceList(orders.items), [orders.items]);
  const printInvoice = printing ? (invoices.find((i) => i.orderId === printing.id) ?? null) : null;

  const tabs: { key: Tab; label: string }[] = [{ key: "all", label: "All" }, ...ORDER_STATUSES.map((s) => ({ key: s as Tab, label: statusLabel(s) }))];
  const filtersActive = Boolean(query || range || payment !== "all" || channel !== "all");

  const clearAll = () => {
    setQuery("");
    setRange(null);
    setPayment("all");
    setChannel("all");
    setTab("all");
  };

  return (
    <>
      <PageHeader title="Orders" description="Review, fulfil and track customer orders. Changes are saved in this browser only (demo)." />

      <AdminCard flush>
        <div className="scrollbar-none overflow-x-auto border-b border-border px-2 sm:px-4">
          <div role="tablist" aria-label="Order status" className="flex min-w-max gap-1">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  "relative flex h-12 items-center gap-2 whitespace-nowrap px-3 text-sm font-medium transition-colors",
                  tab === t.key ? "text-brand-burgundy after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand-burgundy" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
                <span className={cn("rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums", tab === t.key ? "bg-brand-rose/20 text-brand-burgundy" : "bg-muted text-muted-foreground")}>{counts[t.key]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-b border-border p-4 sm:p-5 xl:flex-row xl:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder="Search order ID, customer, email…" label="Search orders" className="xl:max-w-sm xl:flex-1" />
          <div className="flex flex-wrap gap-2">
            <Select value={range?.preset ?? "all"} onValueChange={(v) => setRange(v === "all" ? null : rangeForPreset(v as DatePreset, range ?? undefined))}>
              <SelectTrigger aria-label="Date range" className={trigger}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any date</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="custom">Custom range</SelectItem>
              </SelectContent>
            </Select>
            <Select value={payment} onValueChange={(v) => setPayment(v as "all" | PaymentStatus)}>
              <SelectTrigger aria-label="Payment status" className={trigger}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All payments</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Payment pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
            <Select value={channel} onValueChange={(v) => setChannel(v as "all" | "retail" | "wholesale")}>
              <SelectTrigger aria-label="Channel" className={trigger}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All channels</SelectItem>
                <SelectItem value="retail">Retail</SelectItem>
                <SelectItem value="wholesale">Wholesale</SelectItem>
              </SelectContent>
            </Select>
            {range?.preset === "custom" && (
              <div className="flex items-center gap-2">
                <input type="date" aria-label="From date" value={range.from} max={range.to} onChange={(e) => e.target.value && setRange({ ...range, from: e.target.value })} className={dateInput} />
                <span className="text-xs text-muted-foreground">to</span>
                <input type="date" aria-label="To date" value={range.to} min={range.from} onChange={(e) => e.target.value && setRange({ ...range, to: e.target.value })} className={dateInput} />
              </div>
            )}
          </div>
          <p className="text-xs text-muted-foreground xl:ml-auto" aria-live="polite">
            <span className="font-semibold tabular-nums text-foreground">{filtered.length}</span> orders
          </p>
        </div>

        <OrderTable
          orders={filtered}
          onStatusChange={changeStatus}
          onPrint={setPrinting}
          empty={
            <EmptyState
              icon={filtersActive || tab !== "all" ? PackageSearch : ShoppingBag}
              title="No orders found"
              description="No orders match this status and these filters."
              action={
                <Button variant="outline" onClick={clearAll}>
                  Clear filters
                </Button>
              }
            />
          }
        />
      </AdminCard>

      <InvoiceDialog invoice={printInvoice} order={printing ?? undefined} onClose={() => setPrinting(null)} />
    </>
  );
}
