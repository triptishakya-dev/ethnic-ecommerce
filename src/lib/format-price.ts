const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Formats a number as Indian Rupees, e.g. 12999 -> "₹12,999". */
export function formatPrice(amount: number): string {
  return inr.format(amount);
}

/** Whole-number percentage discount between MRP and selling price. */
export function calcDiscount(mrp: number, price: number): number {
  if (mrp <= 0 || price >= mrp) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}
