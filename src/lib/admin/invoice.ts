import { adminProductSeed } from "@/data/admin/products";
import type { AdminOrder } from "@/types/admin/order";
import type { Invoice, InvoiceLine, InvoiceStatus, TaxBreakdownRow } from "@/types/admin/sales";

/** Store details printed on invoices. The GSTIN is an obvious placeholder, not a real registration. */
export const INVOICE_STORE = {
  name: "Demo Ethnic Boutique",
  address: "12, Heritage Lane, Chandni Chowk, New Delhi 110006, India",
  state: "Delhi",
  gstin: "07DEMOA0000A1Z5",
  email: "hello@demo.example",
  phone: "+91 98765 43210",
} as const;

const round2 = (n: number) => Math.round(n * 100) / 100;

function hsnFor(category: string): string {
  if (category === "sarees") return "5407";
  if (category === "lehengas") return "6204";
  return "6214";
}

/**
 * Builds a tax invoice from an order. Prices are GST-inclusive, so taxable value = amount / (1 + rate).
 * This is a demo calculation for display only — not a statement of tax compliance.
 */
export function buildInvoice(order: AdminOrder, rank: number): Invoice {
  const itemsTotal = order.items.reduce((s, it) => s + it.unitPrice * it.quantity, 0);

  const lines: InvoiceLine[] = order.items.map((it) => {
    const product = adminProductSeed.find((p) => p.id === it.productId);
    const rate = product?.gstRate ?? 5;
    const gross = it.unitPrice * it.quantity;
    const discount = itemsTotal > 0 ? round2((order.discount * gross) / itemsTotal) : 0;
    const net = gross - discount;
    const taxableValue = round2(net / (1 + rate / 100));
    return {
      name: it.name,
      sku: it.sku,
      hsn: hsnFor(product?.category ?? "sarees"),
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      discount,
      taxableValue,
      gstRate: rate,
      gstAmount: round2(net - taxableValue),
      lineTotal: net,
    };
  });

  const interState = order.shippingAddress.state !== INVOICE_STORE.state;

  const byRate = new Map<number, { taxable: number; gst: number }>();
  lines.forEach((l) => {
    const cur = byRate.get(l.gstRate) ?? { taxable: 0, gst: 0 };
    byRate.set(l.gstRate, { taxable: cur.taxable + l.taxableValue, gst: cur.gst + l.gstAmount });
  });
  const tax: TaxBreakdownRow[] = [];
  [...byRate.entries()]
    .sort((a, b) => a[0] - b[0])
    .forEach(([rate, v]) => {
      if (interState) tax.push({ label: `IGST @ ${rate}%`, rate, taxable: round2(v.taxable), amount: round2(v.gst) });
      else {
        tax.push({ label: `CGST @ ${rate / 2}%`, rate: rate / 2, taxable: round2(v.taxable), amount: round2(v.gst / 2) });
        tax.push({ label: `SGST @ ${rate / 2}%`, rate: rate / 2, taxable: round2(v.taxable), amount: round2(v.gst / 2) });
      }
    });

  const taxable = round2(lines.reduce((s, l) => s + l.taxableValue, 0));
  const gst = round2(lines.reduce((s, l) => s + l.gstAmount, 0));

  const status: InvoiceStatus = order.paymentStatus === "paid" ? "paid" : order.paymentStatus === "refunded" ? "void" : "issued";

  return {
    number: `INV-2026-${String(rank).padStart(4, "0")}`,
    orderId: order.id,
    customerId: order.customerId,
    customerName: order.customerName,
    date: order.createdAt.slice(0, 10),
    status,
    lines,
    subtotal: itemsTotal,
    discount: order.discount,
    shipping: order.shipping,
    taxable,
    gst,
    total: order.total,
    interState,
    tax,
  };
}

/** Invoices for every order that has a (non-failed) payment, numbered oldest → newest. */
export function buildInvoiceList(orders: AdminOrder[]): Invoice[] {
  const eligible = orders.filter((o) => o.paymentStatus !== "failed");
  const ranked = [...eligible].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const rankOf = new Map(ranked.map((o, i) => [o.id, i + 1]));
  return eligible
    .map((o) => buildInvoice(o, rankOf.get(o.id) ?? 0))
    .sort((a, b) => b.date.localeCompare(a.date) || b.number.localeCompare(a.number));
}
