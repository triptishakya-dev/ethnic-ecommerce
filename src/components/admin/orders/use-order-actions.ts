"use client";

import { useAdminToast } from "@/components/admin/common/admin-toast";
import { cancellationsDemo } from "@/data/admin/cancellations";
import { ordersDemo } from "@/data/admin/orders";
import { refundsDemo } from "@/data/admin/refunds";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { nextId } from "@/lib/admin/demo-storage";
import { applyOrderStatus, isPrepaid, nowStamp } from "@/lib/admin/order-actions";
import { statusLabel } from "@/components/admin/common/status-badge";
import type { AdminOrder, OrderStatus } from "@/types/admin/order";

/**
 * Order workflow shared by the orders list, order details and cancellation pages.
 * Everything only updates localStorage demo data.
 */
export function useOrderActions() {
  const { toast } = useAdminToast();
  const orders = useDemoCollection(ordersDemo);
  const cancellations = useDemoCollection(cancellationsDemo);
  const refunds = useDemoCollection(refundsDemo);

  /** Cancels an order, records the cancellation and queues a refund for prepaid orders. */
  const cancelOrder = (order: AdminOrder, reason: string, requestId?: string) => {
    const updated = applyOrderStatus(order, "cancelled", reason);
    orders.update(order.id, updated);

    // Cancelling directly also settles any open customer request for the same order.
    const open = requestId ?? cancellations.items.find((c) => c.orderId === order.id && c.status === "requested")?.id;
    if (open) cancellations.update(open, { status: "completed" });
    else {
      cancellations.add({
        id: nextId("CAN", cancellations.items, 5000),
        orderId: order.id,
        customerName: order.customerName,
        reason,
        amount: order.total,
        requestedAt: nowStamp(),
        status: "completed",
      });
    }

    const needsRefund = isPrepaid(order) && order.paymentStatus === "paid";
    if (needsRefund && !refunds.items.some((r) => r.orderId === order.id && r.source === "cancellation")) {
      refunds.add({
        id: nextId("REF", refunds.items, 6000),
        orderId: order.id,
        customerName: order.customerName,
        amount: order.total,
        method: "Original payment method",
        status: "processing",
        createdAt: nowStamp(),
        source: "cancellation",
        paymentMethod: order.paymentMethod,
      });
    }

    toast({
      title: `Order ${order.id} cancelled (demo)`,
      description: needsRefund ? "A refund was added to the Refunds queue." : "No payment had been captured, so no refund is needed.",
      tone: "warning",
    });
  };

  const changeStatus = (order: AdminOrder, next: OrderStatus) => {
    if (next === "cancelled") return cancelOrder(order, "Cancelled by admin");
    orders.update(order.id, applyOrderStatus(order, next));
    toast({ title: `Order ${order.id} marked ${statusLabel(next).toLowerCase()} (demo)`, tone: "success" });
  };

  return { orders, cancellations, refunds, changeStatus, cancelOrder };
}
