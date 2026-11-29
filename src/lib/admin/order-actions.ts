import { DEMO_TODAY } from "./constants";
import { ORDER_FLOW, type AdminOrder, type OrderStatus, type TimelineEntry } from "@/types/admin/order";

/** Demo timestamp: the fixed demo date with the browser's current time of day. Call from event handlers only. */
export function nowStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${DEMO_TODAY}T${p(d.getHours())}:${p(d.getMinutes())}:00Z`;
}

/** Statuses an order can move to from its current one. Delivered and cancelled orders are final. */
export function allowedNext(status: OrderStatus): OrderStatus[] {
  if (status === "cancelled" || status === "delivered") return [];
  const i = ORDER_FLOW.indexOf(status);
  const forward = ORDER_FLOW.slice(i + 1);
  // Orders can be cancelled until they ship.
  return i < ORDER_FLOW.indexOf("shipped") ? [...forward, "cancelled"] : forward;
}

const NOTES: Record<OrderStatus, string> = {
  pending: "Order placed",
  confirmed: "Order confirmed",
  processing: "Being prepared",
  packed: "Packed and quality-checked",
  shipped: "Handed to courier",
  delivered: "Delivered to customer",
  cancelled: "Order cancelled",
};

export function noteFor(status: OrderStatus) {
  return NOTES[status];
}

/** Returns the order with its status, payment state and timeline updated (demo only). */
export function applyOrderStatus(order: AdminOrder, next: OrderStatus, note?: string): AdminOrder {
  const at = nowStamp();
  const timeline: TimelineEntry[] = [...order.timeline, { status: next, at, note: note ?? NOTES[next] }];
  let paymentStatus = order.paymentStatus;

  if (next === "delivered" && order.paymentMethod === "Cash on Delivery" && paymentStatus === "pending") {
    paymentStatus = "paid";
    timeline.push({ status: "payment-received", at, note: "Cash collected on delivery" });
  }
  if (next === "cancelled" && paymentStatus === "paid") paymentStatus = "refunded";

  return { ...order, status: next, paymentStatus, timeline };
}

export const isPrepaid = (o: Pick<AdminOrder, "paymentMethod">) => o.paymentMethod !== "Cash on Delivery";
