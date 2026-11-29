"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Tooltip, XAxis, YAxis } from "recharts";
import { AdminCard } from "@/components/admin/common/admin-card";
import { monthlySales } from "@/lib/admin/analytics";
import { CHART } from "@/lib/admin/chart-colors";
import { formatCompactCurrency, formatCurrency, formatNumber } from "@/lib/admin/format-currency";
import { ChartFrame, ChartTooltipCard } from "./chart-frame";

export function SalesChart() {
  const data = useMemo(() => monthlySales(), []);
  const best = data.reduce((a, b) => (b.sales > a.sales ? b : a));

  return (
    <AdminCard title="Sales overview" description="Total sales by month · last 12 months">
      <ChartFrame height={280} label={`Bar chart of monthly sales. Best month ${best.label} at ${formatCurrency(best.sales)}.`}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="22%">
          <CartesianGrid stroke={CHART.grid} vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 11 }} />
          <YAxis
            width={52}
            tickLine={false}
            axisLine={false}
            tick={{ fill: CHART.axis, fontSize: 11 }}
            tickFormatter={(v: number) => formatCompactCurrency(v)}
          />
          <Tooltip
            cursor={{ fill: "rgba(199,125,145,0.1)" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as (typeof data)[number];
              return (
                <ChartTooltipCard
                  title={p.partial ? `${p.label} (month to date)` : p.label}
                  rows={[
                    { label: "Sales", value: formatCurrency(p.sales), color: CHART.rose },
                    { label: "Orders", value: formatNumber(p.orders) },
                  ]}
                />
              );
            }}
          />
          <Bar dataKey="sales" radius={[6, 6, 0, 0]} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.label} fill={d.label === best.label ? CHART.burgundy : CHART.rose} />
            ))}
          </Bar>
        </BarChart>
      </ChartFrame>
    </AdminCard>
  );
}
