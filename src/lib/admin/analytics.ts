import { CUSTOMERS_BEFORE_START, DAILY, type DailyPoint } from "@/data/admin/dashboard";
import { DEMO_TODAY } from "./constants";
import { addDays, daysBetween } from "./seed";

export interface RangeLike {
  from: string;
  to: string;
}

export type Granularity = "day" | "week" | "month";

const FIRST_DATE = DAILY[0].date;

export function sliceDaily(range: RangeLike): DailyPoint[] {
  return DAILY.filter((p) => p.date >= range.from && p.date <= range.to);
}

/** Same-length window directly before `range`. */
export function previousRange(range: RangeLike): RangeLike {
  const len = daysBetween(range.from, range.to) + 1;
  return { from: addDays(range.from, -len), to: addDays(range.from, -1) };
}

export function summarize(points: DailyPoint[]) {
  return {
    revenue: points.reduce((s, p) => s + p.revenue, 0),
    orders: points.reduce((s, p) => s + p.orders, 0),
    newCustomers: points.reduce((s, p) => s + p.newCustomers, 0),
  };
}

/** Percentage change from `previous` to `current` (null when there's no baseline). */
export function pctChange(current: number, previous: number): number | null {
  if (!previous) return null;
  return ((current - previous) / previous) * 100;
}

export function totalCustomersAt(date: string): number {
  return CUSTOMERS_BEFORE_START + DAILY.filter((p) => p.date <= date).reduce((s, p) => s + p.newCustomers, 0);
}

export function autoGranularity(range: RangeLike): Granularity {
  const n = daysBetween(range.from, range.to) + 1;
  if (n <= 31) return "day";
  if (n <= 120) return "week";
  return "month";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function shortDate(iso: string): string {
  return `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
}

export function monthLabel(iso: string): string {
  return `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(2, 4)}`;
}

export interface SeriesPoint {
  label: string;
  current: number;
  previous: number;
  /** Date span the bucket covers, for tooltips. */
  span: string;
}

/**
 * Revenue series for the current range, with the previous period aligned bucket-for-bucket.
 * Buckets are chosen from the current range and applied by index to the previous one.
 */
export function revenueSeries(range: RangeLike, granularity: Granularity): SeriesPoint[] {
  const cur = sliceDaily(range);
  const prev = sliceDaily(previousRange(range));
  if (cur.length === 0) return [];

  // Group indices into buckets.
  const buckets: number[][] = [];
  if (granularity === "day") {
    cur.forEach((_, i) => buckets.push([i]));
  } else if (granularity === "week") {
    for (let i = 0; i < cur.length; i += 7) buckets.push(cur.slice(i, i + 7).map((_, k) => i + k));
  } else {
    let key = "";
    cur.forEach((p, i) => {
      const k = p.date.slice(0, 7);
      if (k !== key) {
        buckets.push([]);
        key = k;
      }
      buckets[buckets.length - 1].push(i);
    });
  }

  return buckets.map((idx) => {
    const first = cur[idx[0]].date;
    const last = cur[idx[idx.length - 1]].date;
    return {
      label: granularity === "month" ? monthLabel(first) : shortDate(first),
      current: idx.reduce((s, i) => s + cur[i].revenue, 0),
      previous: idx.reduce((s, i) => s + (prev[i]?.revenue ?? 0), 0),
      span: first === last ? shortDate(first) : `${shortDate(first)} – ${shortDate(last)}`,
    };
  });
}

/** Monthly sales for the 12 months ending at the demo month (the last one is month-to-date). */
export function monthlySales(): { label: string; sales: number; orders: number; partial: boolean }[] {
  const months: string[] = [];
  let y = Number(DEMO_TODAY.slice(0, 4));
  let m = Number(DEMO_TODAY.slice(5, 7));
  for (let i = 0; i < 12; i++) {
    months.unshift(`${y}-${String(m).padStart(2, "0")}`);
    m -= 1;
    if (m === 0) {
      m = 12;
      y -= 1;
    }
  }
  return months.map((key) => {
    const pts = DAILY.filter((p) => p.date.startsWith(key));
    const s = summarize(pts);
    return { label: MONTHS[Number(key.slice(5)) - 1], sales: s.revenue, orders: s.orders, partial: key === DEMO_TODAY.slice(0, 7) };
  });
}

/** Whether the analytics dataset fully covers the range's start. */
export function coverageOk(range: RangeLike) {
  return range.from >= FIRST_DATE;
}

/* ------------------- distributions (deterministic, scaled to the range) ------------------- */

const STATUS_SHARE = [
  { status: "delivered", share: 0.5 },
  { status: "shipped", share: 0.17 },
  { status: "processing", share: 0.12 },
  { status: "pending", share: 0.13 },
  { status: "cancelled", share: 0.08 },
] as const;

export function orderDistribution(range: RangeLike) {
  const total = summarize(sliceDaily(range)).orders;
  const jitter = (Number(range.from.slice(8)) % 5) / 100; // small, stable variation per range
  const raw = STATUS_SHARE.map((s, i) => ({ status: s.status, share: s.share + (i % 2 ? jitter : -jitter) / 2 }));
  const sum = raw.reduce((a, b) => a + b.share, 0);
  const counts = raw.map((r) => ({ status: r.status as string, count: Math.round((r.share / sum) * total) }));
  const drift = total - counts.reduce((a, b) => a + b.count, 0);
  counts[0].count += drift; // keep the sum exact
  return { total, counts };
}

const CATEGORY_SHARE = [
  { slug: "sarees", label: "Sarees", share: 0.52 },
  { slug: "lehengas", label: "Lehengas", share: 0.31 },
  { slug: "dupattas", label: "Dupattas", share: 0.17 },
] as const;

export function categoryRevenue(range: RangeLike) {
  const revenue = summarize(sliceDaily(range)).revenue;
  const jitter = (Number(range.from.slice(5, 7)) % 4) / 100;
  const raw = CATEGORY_SHARE.map((c, i) => ({ ...c, share: c.share + (i === 0 ? -jitter : i === 1 ? jitter : 0) }));
  return raw.map((c) => ({ slug: c.slug, label: c.label, revenue: Math.round(revenue * c.share), share: c.share * 100 }));
}

/** Fraction of lifetime activity that falls in the range — used to scale lifetime per-product numbers. */
export function rangeShare(range: RangeLike): number {
  const all = summarize(DAILY).revenue;
  return summarize(sliceDaily(range)).revenue / all;
}
