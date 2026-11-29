"use client";

import { ArrowLeft, Ban, ClipboardList, FileText, Mail, MapPin, Phone, Printer, SearchX, User } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { AdminImage } from "@/components/admin/common/admin-image";
import { ConfirmDialog } from "@/components/admin/common/confirm-dialog";
import { EmptyState } from "@/components/admin/common/empty-state";
import { StatusBadge, statusLabel } from "@/components/admin/common/status-badge";
import { InvoiceDialog } from "@/components/admin/invoices/invoice-dialog";
import { Button } from "@/components/ui/button";
import { buildInvoiceList } from "@/lib/admin/invoice";
import { formatCurrencyExact } from "@/lib/admin/format-currency";
import { formatDateTime } from "@/lib/admin/format-date";
import { allowedNext } from "@/lib/admin/order-actions";
import { cn } from "@/lib/utils";
import { OrderStatusMenu } from "./order-status-menu";
import { OrderSummaryDialog } from "./order-summary-dialog";
import { useOrderActions } from "./use-order-actions";

export function OrderDetails({ id }: { id: string }) {
  const { orders, changeStatus, cancelOrder } = useOrderActions();
  const order = orders.items.find((o) => o.id === id);

  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const invoices = useMemo(() => buildInvoiceList(orders.items), [orders.items]);
  const invoice = order ? (invoices.find((i) => i.orderId === order.id) ?? null) : null;

  if (!orders.hydrated && !order) return <div className="h-96 animate-pulse rounded-xl bg-muted" aria-hidden />;

  if (!order) {
    return (
      <AdminCard>
        <EmptyState
          icon={SearchX}
          title="Order not found"
          description="This order isn't in the demo data."
          action={
            <Button asChild>
              <Link href="/admin/orders">Back to orders</Link>
            </Button>
          }
        />
      </AdminCard>
    );
  }

  const canCancel = allowedNext(order.status).includes("cancelled");
  const money = formatCurrencyExact;
  const a = order.shippingAddress;

  return (
    <>
      <Link href="/admin/orders" className="hit-area -mt-2 mb-4 inline-flex items-center gap-1.5 py-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> All orders
      </Link>

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tabular-nums sm:text-[28px] sm:leading-9">Order #{order.id}</h1>
            <StatusBadge status={order.status} />
            <StatusBadge status={order.paymentStatus}>Payment {order.paymentStatus}</StatusBadge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Placed {formatDateTime(order.createdAt)} · {order.channel === "wholesale" ? "Wholesale" : "Retail"} order
          </p>
        </div>
        <div className="flex flex-wrap gap-2 max-sm:[&>*]:flex-1">
          <Button variant="outline" className="h-10 bg-white" onClick={() => setSummaryOpen(true)}>
            <ClipboardList /> Summary
          </Button>
          <Button variant="outline" className="h-10 bg-white" disabled={!invoice} onClick={() => setInvoiceOpen(true)} title={invoice ? undefined : "No invoice — payment failed"}>
            <Printer /> Print invoice
          </Button>
          <OrderStatusMenu status={order.status} orderId={order.id} onChange={(s) => changeStatus(order, s)} className="h-10" />
          {canCancel && (
            <Button variant="outline" className="h-10 border-danger/40 bg-white text-danger-fg hover:bg-danger/8" onClick={() => setCancelOpen(true)}>
              <Ban /> Cancel order
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <AdminCard title={`Items (${order.items.reduce((s, i) => s + i.quantity, 0)})`} flush>
            <ul className="divide-y divide-border">
              {order.items.map((it) => (
                <li key={`${it.sku}-${it.productId}`} className="flex gap-4 p-4 sm:px-5">
                  <span className="relative block h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <AdminImage src={it.image} alt={it.name} fill sizes="64px" className="object-cover object-top" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/admin/products/${it.productId}`} className="hit-area block truncate font-medium hover:text-brand-burgundy">
                      {it.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">SKU {it.sku}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {it.quantity} × {money(it.unitPrice)}
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold tabular-nums">{money(it.unitPrice * it.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-border bg-muted/30 p-4 text-sm sm:px-5">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{money(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Discount{order.couponCode ? ` (${order.couponCode})` : ""}</dt>
                  <dd className="tabular-nums text-success-fg">− {money(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="tabular-nums">{order.shipping ? money(order.shipping) : "Free"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">GST included</dt>
                <dd className="tabular-nums text-muted-foreground">{money(order.tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{money(order.total)}</dd>
              </div>
            </dl>
          </AdminCard>

          <AdminCard title="Order timeline" description="Every change is recorded here.">
            <ol className="relative space-y-5 border-l border-border pl-6">
              {[...order.timeline].reverse().map((t, i) => (
                <li key={`${t.status}-${t.at}-${i}`} className="relative">
                  <span
                    aria-hidden
                    className={cn("absolute -left-[1.9rem] top-1 h-3 w-3 rounded-full ring-4 ring-card", i === 0 ? "bg-brand-burgundy" : "bg-brand-rose/60")}
                  />
                  <p className="text-sm font-medium">{statusLabel(t.status === "payment-received" ? "payment received" : t.status)}</p>
                  {t.note && <p className="text-sm text-muted-foreground">{t.note}</p>}
                  <p className="text-xs text-muted-foreground">{formatDateTime(t.at)}</p>
                </li>
              ))}
            </ol>
          </AdminCard>
        </div>

        <div className="min-w-0 space-y-6">
          <AdminCard title="Customer" action={<Button asChild variant="outline" size="sm" className="h-9 bg-white"><Link href={`/admin/customers/${order.customerId}`}><User /> View customer</Link></Button>}>
            <p className="font-medium">{order.customerName}</p>
            <p className="mt-2 flex items-center gap-2 break-all text-sm text-muted-foreground">
              <Mail className="h-4 w-4 shrink-0" /> {order.customerEmail}
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="h-4 w-4 shrink-0" /> {a.phone}
            </p>
          </AdminCard>

          <AdminCard title="Shipping address">
            <p className="flex gap-2 text-sm leading-relaxed">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <span>
                <span className="font-medium">{a.name}</span>
                <br />
                {a.line1}
                {a.line2 && <>, {a.line2}</>}
                <br />
                {a.city}, {a.state} {a.pin}
              </span>
            </p>
          </AdminCard>

          <AdminCard title="Payment">
            <dl className="space-y-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Method</dt>
                <dd className="font-medium">{order.paymentMethod}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <StatusBadge status={order.paymentStatus} />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Amount</dt>
                <dd className="font-semibold tabular-nums">{money(order.total)}</dd>
              </div>
              {invoice && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Invoice</dt>
                  <dd>
                    <button type="button" onClick={() => setInvoiceOpen(true)} className="hit-area inline-flex items-center gap-1 font-medium text-brand-burgundy hover:underline">
                      <FileText className="h-3.5 w-3.5" /> {invoice.number}
                    </button>
                  </dd>
                </div>
              )}
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">Demo data — no payment gateway is connected.</p>
          </AdminCard>
        </div>
      </div>

      <InvoiceDialog invoice={invoiceOpen ? invoice : null} order={order} onClose={() => setInvoiceOpen(false)} />
      <OrderSummaryDialog order={summaryOpen ? order : null} onClose={() => setSummaryOpen(false)} />
      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        tone="danger"
        title={`Cancel order #${order.id}?`}
        description={
          order.paymentStatus === "paid"
            ? "The order will be cancelled and a refund will be queued. This is demo data stored in your browser."
            : "The order will be cancelled. No payment was captured, so no refund is needed."
        }
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        onConfirm={() => cancelOrder(order, "Cancelled by admin")}
      />
    </>
  );
}
