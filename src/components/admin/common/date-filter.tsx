"use client";

import { CalendarDays } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DEMO_TODAY } from "@/lib/admin/constants";

export type DatePreset = "today" | "7d" | "30d" | "90d" | "month" | "year" | "custom";

export interface DateRange {
  preset: DatePreset;
  /** Inclusive ISO dates (yyyy-mm-dd). */
  from: string;
  to: string;
}

const PRESETS: { value: DatePreset; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "month", label: "This month" },
  { value: "year", label: "This year" },
  { value: "custom", label: "Custom range" },
];

const iso = (d: Date) => d.toISOString().slice(0, 10);
const shift = (days: number) => {
  const d = new Date(`${DEMO_TODAY}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return iso(d);
};

/** Ranges are relative to the fixed demo "today", never the real clock. */
export function rangeForPreset(preset: DatePreset, current?: DateRange): DateRange {
  switch (preset) {
    case "today":
      return { preset, from: DEMO_TODAY, to: DEMO_TODAY };
    case "7d":
      return { preset, from: shift(-6), to: DEMO_TODAY };
    case "30d":
      return { preset, from: shift(-29), to: DEMO_TODAY };
    case "90d":
      return { preset, from: shift(-89), to: DEMO_TODAY };
    case "month":
      return { preset, from: `${DEMO_TODAY.slice(0, 8)}01`, to: DEMO_TODAY };
    case "year":
      return { preset, from: `${DEMO_TODAY.slice(0, 4)}-01-01`, to: DEMO_TODAY };
    default:
      return { preset: "custom", from: current?.from ?? shift(-29), to: current?.to ?? DEMO_TODAY };
  }
}

export const defaultDateRange: DateRange = rangeForPreset("30d");

export function inRange(date: string, range: { from: string; to: string }): boolean {
  const d = date.slice(0, 10);
  return d >= range.from && d <= range.to;
}

interface DateFilterProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  label?: string;
}

export function DateFilter({ value, onChange, label = "Date range" }: DateFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={value.preset} onValueChange={(v) => onChange(rangeForPreset(v as DatePreset, value))}>
        <SelectTrigger aria-label={label} className="h-10 w-full min-w-[10.5rem] gap-2 bg-white sm:w-auto">
          <CalendarDays className="h-4 w-4 text-muted-foreground" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PRESETS.map((p) => (
            <SelectItem key={p.value} value={p.value}>
              {p.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {value.preset === "custom" && (
        <div className="flex items-center gap-2">
          <input
            type="date"
            aria-label="From date"
            value={value.from}
            max={value.to}
            onChange={(e) => e.target.value && onChange({ ...value, from: e.target.value })}
            className="h-10 rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus:border-brand-rose"
          />
          <span className="text-xs text-muted-foreground">to</span>
          <input
            type="date"
            aria-label="To date"
            value={value.to}
            min={value.from}
            onChange={(e) => e.target.value && onChange({ ...value, to: e.target.value })}
            className="h-10 rounded-lg border border-input bg-white px-2.5 text-sm outline-none focus:border-brand-rose"
          />
        </div>
      )}
    </div>
  );
}
