import { createDemoCollection } from "@/lib/admin/demo-storage";
import { DEMO_TODAY } from "@/lib/admin/constants";
import { addDays, daysBetween } from "@/lib/admin/seed";
import type { ReturnRequest, ReturnStatus } from "@/types/admin/sales";
import { adminOrderSeed } from "./orders";

const REASONS = [
  "Colour looks different from the photos",
  "Size doesn't fit",
  "Received a damaged piece",
  "Wrong item received",
  "Fabric not as expected",
  "Changed my mind",
  "Stitching defect on the border",
  "Arrived too late for the event",
];

const STATUSES: ReturnStatus[] = ["requested", "approved", "in-transit", "received", "completed", "rejected", "requested", "approved", "completed"];

const source = adminOrderSeed.filter((o) => o.status === "delivered" && o.channel === "retail").slice(0, STATUSES.length);

export const returnSeed: ReturnRequest[] = source
  .map((o, i) => {
    const item = o.items[0];
    const requested = addDays(o.createdAt.slice(0, 10), 7 + (i % 3));
    const date = daysBetween(requested, DEMO_TODAY) < 0 ? DEMO_TODAY : requested;
    return {
      id: `RET-${4001 + i}`,
      orderId: o.id,
      customerName: o.customerName,
      productId: item.productId,
      productName: item.name,
      quantity: 1,
      amount: item.unitPrice,
      reason: REASONS[(i * 2 + 1) % REASONS.length],
      requestedAt: `${date}T1${i % 8}:25:00Z`,
      status: STATUSES[i],
    } satisfies ReturnRequest;
  })
  .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));

export const returnsDemo = createDemoCollection<ReturnRequest>("returns", returnSeed);
