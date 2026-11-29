"use client";

import { Ban, Check, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { PageHeader } from "@/components/admin/common/page-header";
import { SearchInput } from "@/components/admin/common/search-input";
import { StatusBadge, statusLabel } from "@/components/admin/common/status-badge";
import { useOrderActions } from "@/components/admin/orders/use-order-actions";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/admin/format-currency";
import { formatDate } from "@/lib/admin/format-date";
import { allowedNext } from "@/lib/admin/order-actions";
import type { CancellationRequest, CancellationStatus } from "@/types/admin/sales";
import { StatusTabs } from "./status-tabs";

type Tab = "all" | CancellationStatus;
const STATUSES: CancellationStatus[] = ["requested", "approved", "rejected", "completed"];

export function CancellationsView() {
  const { orders, cancellations, cancelOrder } = useOrderActions();
  const { toast } = useAdminToast();
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");

  const approve = (c: CancellationRequest) => {
    const order = orders.items.find((o) => o.id === c.orderId);
    if (!order) return toast({ title: "Order not found", tone: "danger" });
    if (!allowedNext(order.status).includes("cancelled")) {
      return toast({ title: `Order ${order.id} can no longer be cancelled`, description: `It is already ${order.status}. Reject the request instead.`, tone: "warning" });
    }
    cancelOrder(order, c.reason, c.id);
  };

  const reject = (c: CancellationRequest) => {
    cancellations.update(c.id, { status: "rejected" });
    toast({ title: `Request ${c.id} rejected (demo)`, description: "The order continues as normal.", tone: "info" });
  };

  const tabs = [{ key: "all" as Tab, label: "All", count: cancellations.items.length }, ...STATUSES.map((s) => ({ key: s as Tab, label: statusLabel(s), count: cancellations.items.filter((c) => c.status === s).length }))];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    return cancellations.items.filter((c) => (tab === "all" || c.status === tab) && (!q || `${c.id} ${c.orderId} ${c.customerName} ${c.reason}`.toLowerCase().includes(q)));
  }, [cancellations.items, tab, query]);

  const columns: Column<CancellationRequest>[] = [
    { id: "id", header: "Request", sortValue: (c) => c.id, cell: (c) => <span className="whitespace-nowrap font-semibold tabular-nums">{c.id}</span> },
    {
      id: "order",
      header: "Order",
      sortValue: (c) => c.orderId,
      cell: (c) => (
        <Link href={`/admin/orders/${c.orderId}`} className="-my-1.5 block py-1.5 font-medium tabular-nums hover:text-brand-burgundy">
          #{c.orderId}
        </Link>
      ),
    },
    { id: "customer", header: "Customer", sortValue: (c) => c.customerName, cell: (c) => <span className="whitespace-nowrap">{c.customerName}</span> },
    { id: "reason", header: "Reason", className: "min-w-[14rem]", cell: (c) => <span className="text-muted-foreground">{c.reason}</span> },
    { id: "amount", header: "Amount", align: "right", sortValue: (c) => c.amount, cell: (c) => <span className="font-semibold tabular-nums">{formatCurrency(c.amount)}</span> },
    { id: "date", header: "Requested", sortValue: (c) => c.requestedAt, cell: (c) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(c.requestedAt)}</span> },
    { id: "status", header: "Status", sortValue: (c) => c.status, cell: (c) => <StatusBadge status={c.status} /> },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (c) =>
        c.status === "requested" ? (
          <div className="flex justify-end gap-1.5">
            <Button size="sm" className="h-9" onClick={() => approve(c)} aria-label={`Approve cancellation ${c.id}`}>
              <Check /> Approve
            </Button>
            <Button size="sm" variant="outline" className="h-9 bg-white" onClick={() => reject(c)} aria-label={`Reject cancellation ${c.id}`}>
              <X /> Reject
            </Button>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
  ];

  return (
    <>
      <PageHeader title="Cancellations" description="Review customer cancellation requests. Approving cancels the order and queues a refund for prepaid orders (demo)." />
      <AdminCard flush>
        <StatusTabs tabs={tabs} value={tab} onChange={setTab} label="Cancellation status" />
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
          <SearchInput value={query} onChange={setQuery} placeholder="Search request, order or customer…" label="Search cancellations" className="sm:max-w-sm sm:flex-1" />
          <p className="text-xs text-muted-foreground sm:ml-auto" aria-live="polite">
            <span className="font-semibold tabular-nums text-foreground">{filtered.length}</span> requests
          </p>
        </div>
        <DataTable
          columns={columns}
          data={filtered}
          getRowId={(c) => c.id}
          caption="Cancellation requests"
          minWidth={980}
          defaultSort={{ id: "date", dir: "desc" }}
          empty={<EmptyState icon={Ban} title="No cancellation requests" description="Nothing matches this status or search." />}
        />
      </AdminCard>
    </>
  );
}
