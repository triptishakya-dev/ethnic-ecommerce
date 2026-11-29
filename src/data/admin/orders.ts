import { addDays, createRng } from "@/lib/admin/seed";
import { createDemoCollection } from "@/lib/admin/demo-storage";
import { DEMO_TODAY } from "@/lib/admin/constants";
import type { AdminOrder, OrderItem, OrderStatus, PaymentMethod, PaymentStatus, TimelineEntry } from "@/types/admin/order";
import { ORDER_FLOW } from "@/types/admin/order";
import { adminCustomerSeed } from "./customers";
import { adminProductSeed } from "./products";

/** 36 generated demo orders over the last ~90 days. Deterministic, newest first. */

const rng = createRng(20261129);

const retail = adminCustomerSeed.filter((c) => c.type === "retail");
const wholesale = adminCustomerSeed.filter((c) => c.type === "wholesale" && c.status === "active");
const sellable = adminProductSeed.filter((p) => p.active && p.stock > 0);

const COUNT = 36;
const WHOLESALE_AT = new Set([4, 9, 15, 22, 30]);
const CANCELLED_AT = new Set([7, 13, 19, 26, 33]);
const COUPONS = ["WELCOME10", "FESTIVE15", "ETHNIC500"] as const;

function statusForAge(daysAgo: number, i: number): OrderStatus {
  if (CANCELLED_AT.has(i)) return "cancelled";
  if (daysAgo <= 0) return "pending";
  if (daysAgo === 1) return rng.pick(["pending", "confirmed"] as const);
  if (daysAgo === 2) return rng.pick(["confirmed", "processing"] as const);
  if (daysAgo === 3) return rng.pick(["processing", "packed"] as const);
  if (daysAgo <= 5) return rng.pick(["packed", "shipped"] as const);
  if (daysAgo <= 8) return rng.pick(["shipped", "delivered"] as const);
  return "delivered";
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function timelineFor(createdAt: string, status: OrderStatus, paid: boolean): TimelineEntry[] {
  const base = Date.parse(createdAt);
  const at = (hours: number) => new Date(base + hours * 3_600_000).toISOString().replace(/\.\d{3}Z$/, "Z");
  const entries: TimelineEntry[] = [{ status: "pending", at: at(0), note: "Order placed" }];
  if (paid) entries.push({ status: "payment-received", at: at(0.1), note: "Payment received" });
  if (status === "cancelled") {
    entries.push({ status: "cancelled", at: at(6), note: "Cancelled at customer's request" });
    return entries;
  }
  const upto = ORDER_FLOW.indexOf(status);
  const notes: Partial<Record<OrderStatus, string>> = {
    confirmed: "Order confirmed",
    processing: "Being prepared",
    packed: "Packed and quality-checked",
    shipped: "Handed to courier",
    delivered: "Delivered to customer",
  };
  const gaps = [0, 3, 14, 30, 52, 118];
  for (let s = 1; s <= upto; s++) entries.push({ status: ORDER_FLOW[s], at: at(gaps[s]), note: notes[ORDER_FLOW[s]] });
  return entries;
}

const orders: AdminOrder[] = [];

for (let i = 0; i < COUNT; i++) {
  const isWholesale = WHOLESALE_AT.has(i);
  const daysAgo = Math.floor(i * 2.5) + rng.int(0, 1);
  const date = addDays(DEMO_TODAY, -daysAgo);
  const createdAt = `${date}T${pad(rng.int(8, 21))}:${pad(rng.int(0, 59))}:00Z`;

  const customer = isWholesale ? wholesale[[...WHOLESALE_AT].indexOf(i) % wholesale.length] : retail[(i * 5 + 3) % retail.length];

  const lineCount = isWholesale ? rng.int(1, 2) : rng.pick([1, 1, 2, 2, 3]);
  const chosen = new Set<number>();
  while (chosen.size < lineCount) chosen.add(rng.int(0, sellable.length - 1));

  const items: OrderItem[] = [...chosen].map((idx) => {
    const p = sellable[idx];
    const quantity = isWholesale ? Math.max(p.wholesaleMinQty, rng.int(10, 24)) : p.category === "dupattas" && rng.chance(0.3) ? 2 : 1;
    return {
      productId: p.id,
      name: p.name,
      sku: p.sku,
      image: p.images[0],
      quantity,
      unitPrice: isWholesale ? p.wholesalePrice : p.price,
      mrp: p.mrp,
    };
  });

  const subtotal = items.reduce((s, it) => s + it.unitPrice * it.quantity, 0);

  let couponCode: string | undefined;
  let discount = 0;
  if (!isWholesale && rng.chance(0.32)) {
    const code = rng.pick(COUPONS);
    if (code === "WELCOME10") discount = Math.min(Math.round(subtotal * 0.1), 1000);
    if (code === "FESTIVE15") discount = Math.min(Math.round(subtotal * 0.15), 3000);
    if (code === "ETHNIC500" && subtotal >= 4000) discount = 500;
    if (discount > 0) couponCode = code;
  }

  const shipping = isWholesale || subtotal - discount >= 2999 ? 0 : 149;
  const rawTax = items.reduce((s, it) => {
    const p = adminProductSeed.find((x) => x.id === it.productId)!;
    const line = it.unitPrice * it.quantity;
    return s + (line * p.gstRate) / (100 + p.gstRate);
  }, 0);
  const tax = Math.round(rawTax * (1 - discount / subtotal));
  const total = subtotal - discount + shipping;

  const paymentMethod: PaymentMethod = isWholesale
    ? rng.pick(["Net Banking", "UPI"] as const)
    : rng.pick(["UPI", "UPI", "UPI", "UPI", "Credit/Debit Card", "Credit/Debit Card", "Credit/Debit Card", "Net Banking", "Cash on Delivery", "Cash on Delivery", "Cash on Delivery"] as const);

  let status = statusForAge(daysAgo, i);
  let paymentStatus: PaymentStatus;
  if (i === 11) {
    status = "pending";
    paymentStatus = "failed";
  } else if (status === "cancelled") {
    paymentStatus = paymentMethod === "Cash on Delivery" ? "pending" : "refunded";
  } else if (paymentMethod === "Cash on Delivery") {
    paymentStatus = status === "delivered" ? "paid" : "pending";
  } else {
    paymentStatus = "paid";
  }

  const addr = customer.addresses[0];
  orders.push({
    id: `AM-${10520 - i}`,
    customerId: customer.id,
    customerName: customer.businessName ?? customer.name,
    customerEmail: customer.email,
    createdAt,
    channel: isWholesale ? "wholesale" : "retail",
    items,
    subtotal,
    discount,
    couponCode,
    shipping,
    tax,
    total,
    paymentMethod,
    paymentStatus,
    status,
    shippingAddress: { ...addr, name: customer.contactPerson ?? customer.name },
    timeline: timelineFor(createdAt, status, paymentStatus === "paid" || paymentStatus === "refunded"),
  });
}

export const adminOrderSeed: AdminOrder[] = orders;

export const ordersDemo = createDemoCollection<AdminOrder>("orders", adminOrderSeed);

export function orderTotals(list: AdminOrder[]) {
  return {
    count: list.length,
    revenue: list.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0),
  };
}
