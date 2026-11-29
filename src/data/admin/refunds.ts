import { createDemoCollection } from "@/lib/admin/demo-storage";
import type { RefundMethod, RefundRecord } from "@/types/admin/sales";
import { adminOrderSeed } from "./orders";
import { returnSeed } from "./returns";

let n = 6000;
const records: RefundRecord[] = [];

// Cancelled, prepaid orders were refunded automatically.
adminOrderSeed
  .filter((o) => o.status === "cancelled" && o.paymentStatus === "refunded")
  .forEach((o) => {
    records.push({
      id: `REF-${++n}`,
      orderId: o.id,
      customerName: o.customerName,
      amount: o.total,
      method: "Original payment method",
      status: "completed",
      createdAt: o.timeline.find((t) => t.status === "cancelled")?.at ?? o.createdAt,
      source: "cancellation",
      paymentMethod: o.paymentMethod,
    });
  });

// Completed returns: some already paid out, one still processing.
const METHODS: RefundMethod[] = ["Original payment method", "UPI", "Store credit", "Bank transfer"];
returnSeed
  .filter((r) => r.status === "completed")
  .forEach((r, i) => {
    const order = adminOrderSeed.find((o) => o.id === r.orderId)!;
    records.push({
      id: `REF-${++n}`,
      orderId: r.orderId,
      customerName: r.customerName,
      amount: r.amount,
      method: order.paymentMethod === "Cash on Delivery" ? "Bank transfer" : METHODS[i % METHODS.length],
      status: i === 0 ? "processing" : "completed",
      createdAt: r.requestedAt,
      source: "return",
      paymentMethod: order.paymentMethod,
    });
  });

// A couple of manual goodwill/adjustment refunds.
const extra = adminOrderSeed.filter((o) => o.status === "delivered" && o.channel === "retail").slice(-2);
extra.forEach((o, i) => {
  records.push({
    id: `REF-${++n}`,
    orderId: o.id,
    customerName: o.customerName,
    amount: i === 0 ? 500 : 299,
    method: i === 0 ? "UPI" : "Bank transfer",
    status: i === 0 ? "pending" : "failed",
    createdAt: o.timeline[o.timeline.length - 1].at,
    source: "manual",
    paymentMethod: o.paymentMethod,
  });
});

export const refundSeed: RefundRecord[] = records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export const refundsDemo = createDemoCollection<RefundRecord>("refunds", refundSeed);
