import type { DailyPoint } from "@/data/admin/dashboard";
import { autoGranularity, monthLabel, previousRange, shortDate, sliceDaily, type Granularity, type RangeLike } from "./analytics";

export interface PeriodRow {
  label: string;
  span: string;
  revenue: number;
  orders: number;
  newCustomers: number;
  aov: number;
  previousRevenue: number;
}

/** Splits the (already sliced) points into buckets of day, week (7 days) or calendar month. */
function bucketIndexes(points: DailyPoint[], granularity: Granularity): number[][] {
  if (granularity === "day") return points.map((_, i) => [i]);
  const buckets: number[][] = [];
  if (granularity === "week") {
    for (let i = 0; i < points.length; i += 7) buckets.push(points.slice(i, i + 7).map((_, k) => i + k));
    return buckets;
  }
  let key = "";
  points.forEach((p, i) => {
    const k = p.date.slice(0, 7);
    if (k !== key) {
      buckets.push([]);
      key = k;
    }
    buckets[buckets.length - 1].push(i);
  });
  return buckets;
}

/** Revenue, orders, average order value and new customers per bucket for the range. */
export function periodRows(range: RangeLike, granularity: Granularity = autoGranularity(range)): PeriodRow[] {
  const cur = sliceDaily(range);
  const prev = sliceDaily(previousRange(range));
  return bucketIndexes(cur, granularity).map((idx) => {
    const first = cur[idx[0]].date;
    const last = cur[idx[idx.length - 1]].date;
    const revenue = idx.reduce((s, i) => s + cur[i].revenue, 0);
    const orders = idx.reduce((s, i) => s + cur[i].orders, 0);
    return {
      label: granularity === "month" ? monthLabel(first) : shortDate(first),
      span: first === last ? shortDate(first) : `${shortDate(first)} – ${shortDate(last)}`,
      revenue,
      orders,
      newCustomers: idx.reduce((s, i) => s + cur[i].newCustomers, 0),
      aov: orders ? Math.round(revenue / orders) : 0,
      previousRevenue: idx.reduce((s, i) => s + (prev[i]?.revenue ?? 0), 0),
    };
  });
}
