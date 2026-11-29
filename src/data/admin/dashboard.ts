import { DEMO_TODAY } from "@/lib/admin/constants";
import { addDays, createRng } from "@/lib/admin/seed";

/**
 * Generated daily analytics (revenue, orders, new customers) for the ~14 months up to the demo "today".
 * It is separate from the 36 sample orders, which are only a recent slice of this activity.
 */
export interface DailyPoint {
  date: string;
  revenue: number;
  orders: number;
  newCustomers: number;
}

export const ANALYTICS_DAYS = 430;
/** Customers that existed before the first analytics day. */
export const CUSTOMERS_BEFORE_START = 930;

// Seasonality: wedding season (Nov–Feb) and the Oct–Nov festive spike.
const MONTH_FACTOR = [1.15, 1.1, 0.9, 0.8, 0.85, 0.78, 0.82, 0.95, 1.05, 1.35, 1.6, 1.3];
const WEEKDAY_FACTOR = [1.15, 0.92, 0.9, 0.93, 0.97, 1.08, 1.2]; // Sun..Sat

function build(): DailyPoint[] {
  const rng = createRng(90210);
  const start = addDays(DEMO_TODAY, -(ANALYTICS_DAYS - 1));
  const points: DailyPoint[] = [];
  for (let i = 0; i < ANALYTICS_DAYS; i++) {
    const date = addDays(start, i);
    const d = new Date(`${date}T00:00:00Z`);
    const month = d.getUTCMonth();
    const day = d.getUTCDate();
    // Diwali 2026 falls on 8 Nov; a short spike either side.
    const diwali = month === 10 && day >= 3 && day <= 11 ? 1.25 : 1;
    const growth = 1 + (i / ANALYTICS_DAYS) * 0.35; // business grows over the period
    const base = 34000 * MONTH_FACTOR[month] * WEEKDAY_FACTOR[d.getUTCDay()] * diwali * growth;
    const revenue = Math.round((base * (1 + rng.noise() * 0.16)) / 10) * 10;
    const aov = 4100 + rng.int(-350, 450);
    const orders = Math.max(1, Math.round(revenue / aov));
    const newCustomers = Math.max(0, Math.round(orders * (0.5 + rng.next() * 0.14)));
    points.push({ date, revenue, orders, newCustomers });
  }
  return points;
}

export const DAILY: DailyPoint[] = build();
