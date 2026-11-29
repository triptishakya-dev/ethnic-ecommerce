"use client";

import { useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import { AdminCard } from "@/components/admin/common/admin-card";
import type { DateRange } from "@/components/admin/common/date-filter";
import { autoGranularity, revenueSeries, type Granularity } from "@/lib/admin/analytics";
import { CHART } from "@/lib/admin/chart-colors";
import { formatCompactCurrency, formatCurrency } from "@/lib/admin/format-currency";
import { cn } from "@/lib/utils";
import { ChartFrame, ChartTooltipCard } from "./chart-frame";

const OPTIONS: { value: Granularity; label: string }[] = [
  { value: "day", label: "Daily" },
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
];

export function RevenueChart({ range }: { range: DateRange }) {
  // `choice` only wins until the range changes; otherwise follow the automatic granularity.
  const [choice, setChoice] = useState<{ key: string; value: Granularity } | null>(null);
  const rangeKey = `${range.from}_${range.to}`;
  const granularity = choice?.key === rangeKey ? choice.value : autoGranularity(range);

  const data = useMemo(() => revenueSeries(range, granularity), [range, granularity]);
  const total = data.reduce((s, d) => s + d.current, 0);
  const prevTotal = data.reduce((s, d) => s + d.previous, 0);

  return (
    <AdminCard
      title="Revenue overview"
      description="Selected period vs the previous period"
      action={
        <div role="group" aria-label="Chart granularity" className="inline-flex rounded-lg border border-border bg-muted/50 p-0.5">
          {OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={granularity === o.value}
              onClick={() => setChoice({ key: rangeKey, value: o.value })}
              className={cn(
                "h-8 rounded-md px-3 text-xs font-medium transition-colors",
                granularity === o.value ? "bg-white text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
        <span className="flex items-center gap-2 text-muted-foreground">
          <span aria-hidden className="h-0.5 w-5 rounded bg-brand-burgundy" /> This period{" "}
          <strong className="font-semibold tabular-nums text-foreground">{formatCurrency(total)}</strong>
        </span>
        <span className="flex items-center gap-2 text-muted-foreground">
          <span aria-hidden className="h-0.5 w-5 rounded border-t-2 border-dashed" style={{ borderColor: CHART.previous }} /> Previous{" "}
          <strong className="font-semibold tabular-nums text-foreground">{formatCurrency(prevTotal)}</strong>
        </span>
      </div>

      <ChartFrame height={280} label={`Line chart of revenue. This period ${formatCurrency(total)}, previous period ${formatCurrency(prevTotal)}.`}>
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={CHART.grid} vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 11 }} minTickGap={24} />
          <YAxis
            width={52}
            tickLine={false}
            axisLine={false}
            tick={{ fill: CHART.axis, fontSize: 11 }}
            tickFormatter={(v: number) => formatCompactCurrency(v)}
          />
          <Tooltip
            cursor={{ stroke: CHART.roseSoft, strokeWidth: 1 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as (typeof data)[number];
              return (
                <ChartTooltipCard
                  title={p.span}
                  rows={[
                    { label: "This period", value: formatCurrency(p.current), color: CHART.burgundy },
                    { label: "Previous", value: formatCurrency(p.previous), color: CHART.previous },
                  ]}
                />
              );
            }}
          />
          <Line type="monotone" dataKey="previous" stroke={CHART.previous} strokeWidth={2} strokeDasharray="5 5" dot={false} isAnimationActive={false} />
          <Line
            type="monotone"
            dataKey="current"
            stroke={CHART.burgundy}
            strokeWidth={2.4}
            dot={data.length <= 14 ? { r: 3, fill: "#fff", stroke: CHART.burgundy, strokeWidth: 2 } : false}
            activeDot={{ r: 5, fill: CHART.rose, stroke: "#fff", strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ChartFrame>
    </AdminCard>
  );
}
