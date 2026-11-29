"use client";

import { useMemo } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import type { DateRange } from "@/components/admin/common/date-filter";
import { categoryRevenue } from "@/lib/admin/analytics";
import { CHART } from "@/lib/admin/chart-colors";
import { formatCompactCurrency } from "@/lib/admin/format-currency";

const COLORS = [CHART.burgundy, CHART.rose, CHART.roseSoft];

export function TopCategories({ range }: { range: DateRange }) {
  const data = useMemo(() => categoryRevenue(range), [range]);

  return (
    <AdminCard title="Top categories" description="Share of revenue in the selected period">
      <ul className="space-y-5">
        {data.map((c, i) => (
          <li key={c.slug}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <span className="font-medium text-foreground">{c.label}</span>
              <span className="tabular-nums text-muted-foreground">
                <strong className="font-semibold text-foreground">{formatCompactCurrency(c.revenue)}</strong> · {Math.round(c.share)}%
              </span>
            </div>
            <div
              className="h-2.5 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label={`${c.label} share of revenue`}
              aria-valuenow={Math.round(c.share)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${c.share}%`, backgroundColor: COLORS[i] }} />
            </div>
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}
