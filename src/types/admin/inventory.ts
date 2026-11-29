export type StockReason = "restock" | "damaged" | "returned" | "correction" | "offline-sale" | "initial";

export interface BackInStockRequest {
  id: string;
  productId: string;
  productName: string;
  name: string;
  email: string;
  /** yyyy-mm-dd */
  requestedAt: string;
  /** "sent" means the (simulated) restock notification was marked as sent. */
  status: "waiting" | "sent";
}

export const STOCK_REASON_LABEL: Record<StockReason, string> = {
  restock: "New stock received",
  damaged: "Damaged / defective",
  returned: "Customer return restocked",
  correction: "Count correction",
  "offline-sale": "Sold offline",
  initial: "Opening balance",
};

export interface StockMovement {
  id: string;
  productId: string;
  /** ISO timestamp (demo display time). */
  at: string;
  /** Positive = added, negative = removed. */
  delta: number;
  /** Stock after the change. */
  balance: number;
  reason: StockReason;
  note?: string;
  by: string;
}
