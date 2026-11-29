"use client";

import type { ReactElement } from "react";
import { ResponsiveContainer } from "recharts";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

interface ChartFrameProps {
  /** Pixel height of the plot area. */
  height: number;
  children: ReactElement;
  className?: string;
  /** Text alternative for assistive tech. */
  label: string;
}

/** Fixed-height wrapper that renders the chart only after hydration (Recharts needs real dimensions). */
export function ChartFrame({ height, children, className, label }: ChartFrameProps) {
  const hydrated = useHydrated();
  return (
    <div role="img" aria-label={label} className={cn("w-full", className)} style={{ height }}>
      {hydrated ? (
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          {children}
        </ResponsiveContainer>
      ) : (
        <div className="h-full w-full animate-pulse rounded-lg bg-muted" />
      )}
    </div>
  );
}

interface TooltipRow {
  label: string;
  value: string;
  color?: string;
}

/** Shared tooltip card for all admin charts. */
export function ChartTooltipCard({ title, rows }: { title?: string; rows: TooltipRow[] }) {
  return (
    <div className="rounded-lg border border-border bg-white px-3 py-2.5 text-xs shadow-pop">
      {title && <p className="mb-1.5 font-medium text-foreground">{title}</p>}
      <ul className="space-y-1">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between gap-6">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              {r.color && <span aria-hidden className="h-2 w-2 rounded-full" style={{ backgroundColor: r.color }} />}
              {r.label}
            </span>
            <span className="font-semibold tabular-nums text-foreground">{r.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
