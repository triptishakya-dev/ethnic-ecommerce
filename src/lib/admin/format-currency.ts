const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const inrExact = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const plain = new Intl.NumberFormat("en-IN");

/** ₹1,23,456 */
export const formatCurrency = (n: number) => inr.format(n);

/** ₹1,23,456.50 — for invoices and line totals. */
export const formatCurrencyExact = (n: number) => inrExact.format(n);

/** 1,23,456 */
export const formatNumber = (n: number) => plain.format(n);

/** Indian-style compact currency: ₹4.2K, ₹12.5L, ₹1.8Cr */
export function formatCompactCurrency(n: number): string {
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 1e7) return `${sign}₹${trim(abs / 1e7)}Cr`;
  if (abs >= 1e5) return `${sign}₹${trim(abs / 1e5)}L`;
  if (abs >= 1e3) return `${sign}₹${trim(abs / 1e3)}K`;
  return `${sign}₹${abs}`;
}

function trim(v: number) {
  return v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2).replace(/\.?0+$/, "");
}

/** +12.4% / -3.1% */
export function formatPercent(n: number, withSign = true): string {
  const s = n.toFixed(1).replace(/\.0$/, "");
  return `${withSign && n > 0 ? "+" : ""}${s}%`;
}
