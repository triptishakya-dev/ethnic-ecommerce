"use client";

import { ArrowLeft, Building2, Mail, MapPin, Phone, SearchX } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { adminTextarea } from "@/components/admin/common/form-controls";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { Button } from "@/components/ui/button";
import { customersDemo } from "@/data/admin/customers";
import { ordersDemo } from "@/data/admin/orders";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { buildCustomerStats, EMPTY_STATS } from "@/lib/admin/customer-stats";
import { formatCurrency } from "@/lib/admin/format-currency";
import { formatDate } from "@/lib/admin/format-date";
import type { AdminCustomer } from "@/types/admin/customer";
import type { AdminOrder } from "@/types/admin/order";

function Notes({ customer }: { customer: AdminCustomer }) {
  const { update } = useDemoCollection(customersDemo);
  const { toast } = useAdminToast();
  const [value, setValue] = useState(customer.notes);
  const dirty = value !== customer.notes;

  return (
    <AdminCard title="Internal notes" description="Only visible to your team.">
      <label htmlFor="customer-notes" className="sr-only">
        Internal notes
      </label>
      <textarea id="customer-notes" value={value} onChange={(e) => setValue(e.target.value)} maxLength={500} rows={4} className={adminTextarea} placeholder="Preferences, occasions, reminders…" />
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-xs text-muted-foreground tabular-nums">{value.length}/500</span>
        <Button
          size="sm"
          className="h-9"
          disabled={!dirty}
          onClick={() => {
            update(customer.id, { notes: value.trim() });
            toast({ title: "Notes saved (demo)", tone: "success" });
          }}
        >
          Save notes
        </Button>
      </div>
    </AdminCard>
  );
}

export function CustomerDetails({ id }: { id: string }) {
  const customers = useDemoCollection(customersDemo);
  const orders = useDemoCollection(ordersDemo);
  const { toast } = useAdminToast();
  const customer = customers.items.find((c) => c.id === id);

  const mine = useMemo(() => orders.items.filter((o) => o.customerId === id), [orders.items, id]);
  const stats = useMemo(() => buildCustomerStats(mine).get(id) ?? EMPTY_STATS, [mine, id]);

  if (!customers.hydrated && !customer) return <div className="h-96 animate-pulse rounded-xl bg-muted" aria-hidden />;

  if (!customer) {
    return (
      <AdminCard>
        <EmptyState icon={SearchX} title="Customer not found" description="This customer isn't in the demo data." action={<Button asChild><Link href="/admin/customers">Back to customers</Link></Button>} />
      </AdminCard>
    );
  }

  const isWholesale = customer.type === "wholesale";
  const active = (customer.status ?? "active") === "active";
  const avg = stats.orders ? stats.spent / stats.orders : 0;

  const columns: Column<AdminOrder>[] = [
    { id: "id", header: "Order", sortValue: (o) => o.id, cell: (o) => <Link href={`/admin/orders/${o.id}`} className="-my-1.5 block py-1.5 font-semibold tabular-nums hover:text-brand-burgundy">#{o.id}</Link> },
    { id: "date", header: "Date", sortValue: (o) => o.createdAt, cell: (o) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(o.createdAt)}</span> },
    { id: "items", header: "Items", align: "right", cell: (o) => <span className="tabular-nums">{o.items.reduce((s, i) => s + i.quantity, 0)}</span> },
    { id: "total", header: "Total", align: "right", sortValue: (o) => o.total, cell: (o) => <span className="font-semibold tabular-nums">{formatCurrency(o.total)}</span> },
    { id: "payment", header: "Payment", cell: (o) => <StatusBadge status={o.paymentStatus} /> },
    { id: "status", header: "Status", sortValue: (o) => o.status, cell: (o) => <StatusBadge status={o.status} /> },
  ];

  const tiles = [
    { label: "Orders", value: String(stats.orders) },
    { label: "Total spent", value: formatCurrency(stats.spent) },
    { label: "Average order", value: formatCurrency(Math.round(avg)) },
    { label: "Last order", value: stats.lastOrderAt ? formatDate(stats.lastOrderAt) : "—" },
  ];

  return (
    <>
      <Link href={isWholesale ? "/admin/wholesale" : "/admin/customers"} className="hit-area -mt-2 mb-4 inline-flex items-center gap-1.5 py-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> {isWholesale ? "Wholesale" : "All customers"}
      </Link>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-balance text-2xl font-semibold sm:text-[28px] sm:leading-9">{customer.businessName ?? customer.name}</h1>
            <StatusBadge tone={isWholesale ? "rose" : "neutral"}>{isWholesale ? "Wholesale" : "Retail"}</StatusBadge>
            <StatusBadge status={active ? "active" : "inactive"} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {customer.id} · Customer since {formatDate(customer.joinedAt)}
          </p>
        </div>
        <Button
          variant="outline"
          className="h-10 bg-white"
          onClick={() => {
            customers.update(customer.id, { status: active ? "inactive" : "active" });
            toast({ title: `${customer.name} marked ${active ? "inactive" : "active"} (demo)`, tone: "info" });
          }}
        >
          {active ? "Mark inactive" : "Mark active"}
        </Button>
      </div>

      <section aria-label="Customer summary" className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-xl border border-border bg-card p-4 shadow-card sm:p-5">
            <p className="text-[13px] font-medium text-muted-foreground">{t.label}</p>
            <p className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl">{t.value}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <AdminCard title="Contact">
            <ul className="space-y-2.5 text-sm">
              {isWholesale && customer.contactPerson && (
                <li className="flex items-center gap-2.5">
                  <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" /> {customer.contactPerson}
                </li>
              )}
              <li className="flex items-center gap-2.5 break-all">
                <Mail className="h-4 w-4 shrink-0 text-muted-foreground" /> {customer.email}
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-muted-foreground" /> {customer.phone}
              </li>
            </ul>
            {isWholesale && customer.gstin && (
              <p className="mt-4 border-t border-border pt-3 text-sm">
                <span className="text-muted-foreground">GSTIN </span>
                <span className="font-medium tabular-nums">{customer.gstin}</span>
                <span className="block text-xs text-muted-foreground">Fictional demo number</span>
              </p>
            )}
          </AdminCard>

          <AdminCard title={`Addresses (${customer.addresses.length})`}>
            {customer.addresses.length === 0 ? (
              <p className="text-sm text-muted-foreground">No saved addresses.</p>
            ) : (
              <ul className="space-y-4">
                {customer.addresses.map((a, i) => (
                  <li key={i} className="flex gap-2 text-sm leading-relaxed">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <span>
                      <span className="font-medium">{a.name}</span>
                      <br />
                      {a.line1}
                      {a.line2 && <>, {a.line2}</>}
                      <br />
                      {a.city}, {a.state} {a.pin}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </AdminCard>

          <Notes key={`${customer.id}-${customer.notes}`} customer={customer} />
        </div>

        <AdminCard title="Order history" description={`${mine.length} order${mine.length === 1 ? "" : "s"}`} flush className="self-start">
          <DataTable
            columns={columns}
            data={mine}
            getRowId={(o) => o.id}
            caption={`Orders from ${customer.name}`}
            minWidth={640}
            defaultPageSize={10}
            defaultSort={{ id: "date", dir: "desc" }}
            empty={<EmptyState icon={SearchX} title="No orders yet" description="Orders from this customer will appear here." />}
          />
        </AdminCard>
      </div>
    </>
  );
}
