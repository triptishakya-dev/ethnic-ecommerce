"use client";

import { Undo2, X } from "lucide-react";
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
import { ordersDemo } from "@/data/admin/orders";
import { refundsDemo } from "@/data/admin/refunds";
import { returnsDemo } from "@/data/admin/returns";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { nextId } from "@/lib/admin/demo-storage";
import { formatCurrency } from "@/lib/admin/format-currency";
import { formatDate } from "@/lib/admin/format-date";
import { nowStamp } from "@/lib/admin/order-actions";
import { RETURN_FLOW, type ReturnRequest, type ReturnStatus } from "@/types/admin/sales";
import { StatusTabs } from "./status-tabs";

type Tab = "all" | ReturnStatus;
const STATUSES: ReturnStatus[] = [...RETURN_FLOW, "rejected"];

const ACTION_LABEL: Partial<Record<ReturnStatus, string>> = {
  approved: "Approve",
  "in-transit": "Mark in transit",
  received: "Mark received",
  completed: "Complete return",
};

export function ReturnsView() {
  const returns = useDemoCollection(returnsDemo);
  const refunds = useDemoCollection(refundsDemo);
  const orders = useDemoCollection(ordersDemo);
  const { toast } = useAdminToast();
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");

  const advance = (r: ReturnRequest, next: ReturnStatus) => {
    returns.update(r.id, { status: next });
    let description: string | undefined;
    if (next === "completed" && !refunds.items.some((f) => f.source === "return" && f.orderId === r.orderId && f.amount === r.amount)) {
      const order = orders.items.find((o) => o.id === r.orderId);
      refunds.add({
        id: nextId("REF", refunds.items, 6000),
        orderId: r.orderId,
        customerName: r.customerName,
        amount: r.amount,
        method: order?.paymentMethod === "Cash on Delivery" ? "Bank transfer" : "Original payment method",
        status: "pending",
        createdAt: nowStamp(),
        source: "return",
        paymentMethod: order?.paymentMethod ?? "UPI",
      });
      description = "A pending refund was added to the Refunds queue.";
    }
    toast({ title: `Return ${r.id}: ${statusLabel(next).toLowerCase()} (demo)`, description, tone: next === "rejected" ? "info" : "success" });
  };

  const nextStep = (s: ReturnStatus): ReturnStatus | null => {
    const i = RETURN_FLOW.indexOf(s);
    return i >= 0 && i < RETURN_FLOW.length - 1 ? RETURN_FLOW[i + 1] : null;
  };

  const tabs = [{ key: "all" as Tab, label: "All", count: returns.items.length }, ...STATUSES.map((s) => ({ key: s as Tab, label: statusLabel(s), count: returns.items.filter((r) => r.status === s).length }))];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    return returns.items.filter((r) => (tab === "all" || r.status === tab) && (!q || `${r.id} ${r.orderId} ${r.customerName} ${r.productName}`.toLowerCase().includes(q)));
  }, [returns.items, tab, query]);

  const columns: Column<ReturnRequest>[] = [
    { id: "id", header: "Return", sortValue: (r) => r.id, cell: (r) => <span className="whitespace-nowrap font-semibold tabular-nums">{r.id}</span> },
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
    {
      id: "product",
      header: "Product",
      className: "min-w-[12rem]",
      sortValue: (r) => r.productName,
      cell: (r) => (
        <div className="min-w-0">
          <p className="max-w-[15rem] truncate font-medium">{r.productName}</p>
          <p className="text-xs text-muted-foreground">Qty {r.quantity}</p>
        </div>
      ),
    },
    { id: "reason", header: "Reason", className: "min-w-[12rem]", cell: (r) => <span className="text-muted-foreground">{r.reason}</span> },
    { id: "amount", header: "Amount", align: "right", sortValue: (r) => r.amount, cell: (r) => <span className="font-semibold tabular-nums">{formatCurrency(r.amount)}</span> },
    { id: "date", header: "Requested", sortValue: (r) => r.requestedAt, cell: (r) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(r.requestedAt)}</span> },
    { id: "status", header: "Status", sortValue: (r) => r.status, cell: (r) => <StatusBadge status={r.status} /> },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (r) => {
        const next = nextStep(r.status);
        if (!next) return <span className="text-xs text-muted-foreground">—</span>;
        return (
          <div className="flex justify-end gap-1.5">
            <Button size="sm" className="h-9 whitespace-nowrap" onClick={() => advance(r, next)} aria-label={`${ACTION_LABEL[next]}: ${r.id}`}>
              {ACTION_LABEL[next]}
            </Button>
            {r.status === "requested" && (
              <Button size="sm" variant="outline" className="h-9 bg-white" onClick={() => advance(r, "rejected")} aria-label={`Reject return ${r.id}`}>
                <X /> Reject
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <PageHeader title="Returns" description="Move return requests through approval, transit and receipt. Completing a return queues a refund (demo)." />
      <AdminCard flush>
        <StatusTabs tabs={tabs} value={tab} onChange={setTab} label="Return status" />
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
          <SearchInput value={query} onChange={setQuery} placeholder="Search return, order, customer or product…" label="Search returns" className="sm:max-w-sm sm:flex-1" />
          <p className="text-xs text-muted-foreground sm:ml-auto" aria-live="polite">
            <span className="font-semibold tabular-nums text-foreground">{filtered.length}</span> returns
          </p>
        </div>
        <DataTable
          columns={columns}
          data={filtered}
          getRowId={(r) => r.id}
          caption="Return requests"
          minWidth={1100}
          defaultSort={{ id: "date", dir: "desc" }}
          empty={<EmptyState icon={Undo2} title="No returns" description="Nothing matches this status or search." />}
        />
      </AdminCard>
    </>
  );
}
