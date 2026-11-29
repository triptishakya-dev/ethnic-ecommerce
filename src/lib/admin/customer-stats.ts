import type { AdminOrder } from "@/types/admin/order";

export interface CustomerStats {
  orders: number;
  spent: number;
  lastOrderAt: string | null;
}

/** Orders count every order; spend only counts orders that were not cancelled and had a payment. */
export function buildCustomerStats(orders: AdminOrder[]): Map<string, CustomerStats> {
  const map = new Map<string, CustomerStats>();
  orders.forEach((o) => {
    const cur = map.get(o.customerId) ?? { orders: 0, spent: 0, lastOrderAt: null };
    cur.orders += 1;
    if (o.status !== "cancelled" && o.paymentStatus !== "failed") cur.spent += o.total;
    if (!cur.lastOrderAt || o.createdAt > cur.lastOrderAt) cur.lastOrderAt = o.createdAt;
    map.set(o.customerId, cur);
  });
  return map;
}

export const EMPTY_STATS: CustomerStats = { orders: 0, spent: 0, lastOrderAt: null };
