"use client";

import { StatusBadge } from "@/components/admin/common/status-badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatCurrencyExact } from "@/lib/admin/format-currency";
import { formatDateTime } from "@/lib/admin/format-date";
import type { AdminOrder } from "@/types/admin/order";

/** Compact read-only summary of an order. */
export function OrderSummaryDialog({ order, onClose }: { order: AdminOrder | null; onClose: () => void }) {
  return (
    <Dialog open={Boolean(order)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90dvh] max-w-[calc(100vw-2rem)] overflow-y-auto sm:max-w-lg">
        {order && (
          <>
            <DialogHeader>
              <DialogTitle>Order summary · #{order.id}</DialogTitle>
              <DialogDescription>
                {order.customerName} · {formatDateTime(order.createdAt)}
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={order.status} />
              <StatusBadge status={order.paymentStatus}>
                {order.paymentMethod} · {order.paymentStatus}
              </StatusBadge>
            </div>
            <ul className="divide-y divide-border rounded-lg border border-border text-sm">
              {order.items.map((it) => (
                <li key={`${it.sku}-${it.productId}`} className="flex items-start justify-between gap-3 px-3 py-2.5">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{it.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {it.sku} · {it.quantity} × {formatCurrencyExact(it.unitPrice)}
                    </span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums">{formatCurrencyExact(it.unitPrice * it.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{formatCurrencyExact(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Discount{order.couponCode ? ` (${order.couponCode})` : ""}</dt>
                  <dd className="tabular-nums">− {formatCurrencyExact(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="tabular-nums">{order.shipping ? formatCurrencyExact(order.shipping) : "Free"}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatCurrencyExact(order.total)}</dd>
              </div>
            </dl>
            <p className="text-xs text-muted-foreground">
              Ship to {order.shippingAddress.name}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pin}
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
