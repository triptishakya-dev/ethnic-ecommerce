import { createDemoCollection } from "@/lib/admin/demo-storage";
import { addDays } from "@/lib/admin/seed";
import type { CancellationRequest } from "@/types/admin/sales";
import { adminOrderSeed } from "./orders";

const REASONS = [
  "Ordered by mistake",
  "Found a better price elsewhere",
  "Delivery is taking too long",
  "Need a different size or colour",
  "Duplicate order placed",
  "Event postponed",
  "Payment issue — will reorder",
  "Changed my mind",
];

const done = adminOrderSeed.filter((o) => o.status === "cancelled");
const open = adminOrderSeed.filter((o) => ["pending", "confirmed", "processing"].includes(o.status) && o.paymentStatus !== "failed").slice(0, 3);

let n = 5000;

const completed: CancellationRequest[] = done.map((o, i) => ({
  id: `CAN-${++n}`,
  orderId: o.id,
  customerName: o.customerName,
  reason: REASONS[(i * 3 + 1) % REASONS.length],
  amount: o.total,
  requestedAt: o.timeline.find((t) => t.status === "cancelled")?.at ?? o.createdAt,
  status: "completed",
}));

const requested: CancellationRequest[] = open.map((o, i) => ({
  id: `CAN-${++n}`,
  orderId: o.id,
  customerName: o.customerName,
  reason: REASONS[(i * 2 + 4) % REASONS.length],
  amount: o.total,
  requestedAt: `${addDays(o.createdAt.slice(0, 10), 0)}T${String(15 + i).padStart(2, "0")}:10:00Z`,
  status: "requested",
}));

export const cancellationSeed: CancellationRequest[] = [...requested, ...completed].sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));

export const cancellationsDemo = createDemoCollection<CancellationRequest>("cancellations", cancellationSeed);
