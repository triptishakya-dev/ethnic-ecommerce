import type { PaymentMethod } from "./order";

/* ------------------------------- cancellations ------------------------------- */

export type CancellationStatus = "requested" | "approved" | "rejected" | "completed";

export interface CancellationRequest {
  id: string;
  orderId: string;
  customerName: string;
  reason: string;
  amount: number;
  /** ISO timestamp (demo display time). */
  requestedAt: string;
  status: CancellationStatus;
}

/* ---------------------------------- returns ---------------------------------- */

export type ReturnStatus = "requested" | "approved" | "in-transit" | "received" | "completed" | "rejected";

export const RETURN_FLOW: ReturnStatus[] = ["requested", "approved", "in-transit", "received", "completed"];

export interface ReturnRequest {
  id: string;
  orderId: string;
  customerName: string;
  productId: string;
  productName: string;
  quantity: number;
  /** Value of the returned units. */
  amount: number;
  reason: string;
  requestedAt: string;
  status: ReturnStatus;
}

/* ---------------------------------- refunds ---------------------------------- */

export type RefundStatus = "pending" | "processing" | "completed" | "failed";
export type RefundMethod = "Original payment method" | "UPI" | "Bank transfer" | "Store credit";

export interface RefundRecord {
  id: string;
  orderId: string;
  customerName: string;
  amount: number;
  method: RefundMethod;
  status: RefundStatus;
  createdAt: string;
  /** What triggered the refund. */
  source: "cancellation" | "return" | "manual";
  paymentMethod: PaymentMethod;
}

/* ---------------------------------- invoices --------------------------------- */

export type InvoiceStatus = "paid" | "issued" | "void";

export interface InvoiceLine {
  name: string;
  sku: string;
  hsn: string;
  quantity: number;
  /** Tax-inclusive unit price. */
  unitPrice: number;
  /** Discount allocated to this line. */
  discount: number;
  taxableValue: number;
  gstRate: number;
  gstAmount: number;
  lineTotal: number;
}

export interface TaxBreakdownRow {
  label: string;
  rate: number;
  taxable: number;
  amount: number;
}

export interface Invoice {
  number: string;
  orderId: string;
  customerId: string;
  customerName: string;
  /** yyyy-mm-dd */
  date: string;
  status: InvoiceStatus;
  lines: InvoiceLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  taxable: number;
  gst: number;
  total: number;
  /** Intra-state supplies use CGST + SGST, inter-state use IGST. */
  interState: boolean;
  tax: TaxBreakdownRow[];
}
