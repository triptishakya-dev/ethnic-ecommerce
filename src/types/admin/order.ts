export type OrderStatus = "pending" | "confirmed" | "processing" | "packed" | "shipped" | "delivered" | "cancelled";

export const ORDER_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing", "packed", "shipped", "delivered", "cancelled"];

/** The happy-path sequence an order moves through. */
export const ORDER_FLOW: OrderStatus[] = ["pending", "confirmed", "processing", "packed", "shipped", "delivered"];

export type PaymentMethod = "UPI" | "Credit/Debit Card" | "Net Banking" | "Cash on Delivery";
export type PaymentStatus = "paid" | "pending" | "failed" | "refunded";

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  image: string;
  quantity: number;
  unitPrice: number;
  mrp: number;
}

export interface ShippingAddress {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pin: string;
  phone: string;
}

export interface TimelineEntry {
  status: OrderStatus | "payment-received";
  /** ISO timestamp. */
  at: string;
  note?: string;
}

export interface AdminOrder {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  /** ISO timestamp. */
  createdAt: string;
  channel: "retail" | "wholesale";
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  shipping: number;
  /** GST included in the total (prices are tax-inclusive). */
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  shippingAddress: ShippingAddress;
  timeline: TimelineEntry[];
}
