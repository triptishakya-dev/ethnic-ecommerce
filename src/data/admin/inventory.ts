import { createDemoCollection } from "@/lib/admin/demo-storage";
import { createRng } from "@/lib/admin/seed";
import { DEMO_TODAY } from "@/lib/admin/constants";
import { addDays } from "@/lib/admin/seed";
import type { StockMovement, StockReason } from "@/types/admin/inventory";
import { adminProductSeed } from "./products";

/** Generated stock history: an opening balance plus one or two later movements per product. */
function build(): StockMovement[] {
  const rng = createRng(4242);
  const list: StockMovement[] = [];
  let n = 0;
  for (const p of adminProductSeed) {
    const opening = p.stock + p.unitsSold > 0 ? Math.min(120, p.stock + rng.int(20, 60)) : p.stock;
    const reasons: { reason: StockReason; delta: number; note?: string }[] = [];
    reasons.push({ reason: "initial", delta: opening, note: "Opening balance" });
    const sold = opening - p.stock;
    if (sold > 0) reasons.push({ reason: "offline-sale", delta: -Math.min(sold, rng.int(1, 5)), note: "Showroom sale" });
    if (rng.chance(0.4)) reasons.push({ reason: "restock", delta: rng.int(5, 20), note: "Supplier delivery" });
    if (rng.chance(0.25)) reasons.push({ reason: "damaged", delta: -1, note: "Snag found during quality check" });

    let balance = 0;
    const base = Math.max(10, reasons.length * 6);
    reasons.forEach((r, i) => {
      balance += r.delta;
      list.push({
        id: `MOV-${String(++n).padStart(4, "0")}`,
        productId: p.id,
        at: `${addDays(DEMO_TODAY, -(base - i * 6 + rng.int(0, 3)))}T1${rng.int(0, 7)}:${String(rng.int(0, 59)).padStart(2, "0")}:00Z`,
        delta: r.delta,
        balance,
        reason: r.reason,
        note: r.note,
        by: "Admin",
      });
    });
    // The last recorded balance should match the product's current stock.
    const last = list[list.length - 1];
    if (last.balance !== p.stock) {
      const diff = p.stock - last.balance;
      list.push({
        id: `MOV-${String(++n).padStart(4, "0")}`,
        productId: p.id,
        at: `${addDays(DEMO_TODAY, -rng.int(1, 4))}T11:20:00Z`,
        delta: diff,
        balance: p.stock,
        reason: "correction",
        note: "Stock count",
        by: "Admin",
      });
    }
  }
  return list.sort((a, b) => b.at.localeCompare(a.at));
}

export const stockHistorySeed: StockMovement[] = build();

export const stockHistoryDemo = createDemoCollection<StockMovement>("stock-history", stockHistorySeed);
