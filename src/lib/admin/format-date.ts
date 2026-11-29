import { DEMO_TODAY } from "./constants";
import { daysBetween } from "./seed";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** 29 Nov 2026 */
export function formatDate(iso: string): string {
  return `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
}

/** 29 Nov, 10:24 AM — demo timestamps are treated as display (IST) time. */
export function formatDateTime(iso: string): string {
  const h = Number(iso.slice(11, 13));
  const m = iso.slice(14, 16);
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}, ${hour12}:${m} ${h >= 12 ? "PM" : "AM"}`;
}

/** Today / Yesterday / 3 days ago / 12 Nov — relative to the fixed demo "today". */
export function relativeDay(iso: string): string {
  const diff = daysBetween(iso, DEMO_TODAY);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return `${diff} days ago`;
  return formatDate(iso).replace(/ \d{4}$/, "");
}
