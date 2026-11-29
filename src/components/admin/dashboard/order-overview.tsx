"use client";

import { useMemo } from "react";
import { Cell, Pie, PieChart, Tooltip } from "recharts";
import { AdminCard } from "@/components/admin/common/admin-card";
import type { DateRange } from "@/components/admin/common/date-filter";
import { statusLabel } from "@/components/admin/common/status-badge";
import { orderDistribution } from "@/lib/admin/analytics";
import { STATUS_COLORS } from "@/lib/admin/chart-colors";
import { formatNumber } from "@/lib/admin/format-currency";
import { ChartFrame, ChartTooltipCard } from "./chart-frame";

export function OrderOverview({ range }: { range: DateRange }) {
  const { total, counts } = useMemo(() => orderDistribution(range), [range]);

  return (
    <AdminCard title="Order distribution" description="Orders by status in the selected period">
      <div className="relative">
        <ChartFrame height={200} label={`Donut chart of ${formatNumber(total)} orders by status.`}>
          <PieChart>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as (typeof counts)[number];
                return (
                  <ChartTooltipCard
                    rows={[{ label: statusLabel(p.status), value: `${formatNumber(p.count)} (${Math.round((p.count / total) * 100)}%)`, color: STATUS_COLORS[p.status] }]}
                  />
                );
              }}
            />
            <Pie data={counts} dataKey="count" nameKey="status" innerRadius={62} outerRadius={90} paddingAngle={2} stroke="none" isAnimationActive={false}>
              {counts.map((c) => (
                <Cell key={c.status} fill={STATUS_COLORS[c.status]} />
              ))}
            </Pie>
          </PieChart>
        </ChartFrame>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tabular-nums">{formatNumber(total)}</span>
          <span className="text-xs text-muted-foreground">Orders</span>
        </div>
      </div>

      <ul className="mt-4 grid grid-cols-1 gap-2 text-sm min-[420px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {counts.map((c) => (
          <li key={c.status} className="flex items-center justify-between gap-3 rounded-lg bg-muted/40 px-3 py-2">
            <span className="flex items-center gap-2 text-foreground/80">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[c.status] }} />
              {statusLabel(c.status)}
            </span>
            <span className="font-semibold tabular-nums">{formatNumber(c.count)}</span>
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}
