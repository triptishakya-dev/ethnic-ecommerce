"use client";

import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Area, AreaChart, YAxis } from "recharts";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatPercent } from "@/lib/admin/format-currency";
import { CHART } from "@/lib/admin/chart-colors";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  /** % change vs the previous period; null when there is no baseline. */
  change: number | null;
  /** When true, an increase is bad (e.g. pending orders, low stock). */
  invertTone?: boolean;
  /** Comparison text, e.g. "vs ₹14.2L previous 30 days". */
  caption: string;
  series: number[];
  href?: string;
  /** Hex used for the sparkline. */
  color?: string;
  /** Small unit printed after the % badge for context, e.g. "this period". */
  className?: string;
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const hydrated = useHydrated();
  const points = data.map((v, i) => ({ i, v }));
  const id = `spark-${color.replace("#", "")}`;
  if (!hydrated) return <div className="h-10 w-24 animate-pulse rounded bg-muted" aria-hidden />;
  return (
    <AreaChart width={96} height={40} data={points} margin={{ top: 4, right: 0, left: 0, bottom: 0 }} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.35} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <YAxis hide domain={["dataMin", "dataMax"]} />
      <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.8} fill={`url(#${id})`} dot={false} isAnimationActive={false} />
    </AreaChart>
  );
}

export function StatCard({ title, value, icon: Icon, change, invertTone, caption, series, href, color = CHART.rose, className }: StatCardProps) {
  const flat = change === null || Math.abs(change) < 0.05;
  const up = (change ?? 0) > 0;
  const good = invertTone ? !up : up;
  const Trend = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-rose/14 text-brand-burgundy">
          <Icon className="h-5 w-5" strokeWidth={1.8} />
        </span>
        <Sparkline data={series} color={color} />
      </div>
      <p className="mt-4 text-[13px] font-medium text-muted-foreground">{title}</p>
      <p className="mt-0.5 text-[26px] font-semibold leading-tight tabular-nums tracking-tight text-foreground">{value}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        <span
          className={cn(
            "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold tabular-nums",
            flat ? "bg-muted text-muted-foreground" : good ? "bg-success/12 text-success-fg" : "bg-danger/12 text-danger-fg",
          )}
        >
          <Trend className="h-3.5 w-3.5" />
          {change === null ? "New" : formatPercent(change)}
        </span>
        <span className="text-muted-foreground">{caption}</span>
      </div>
    </>
  );

  const cls = cn(
    "block rounded-xl border border-border bg-card p-4 shadow-card transition-shadow sm:p-5",
    href && "hover:shadow-pop",
    className,
  );

  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
