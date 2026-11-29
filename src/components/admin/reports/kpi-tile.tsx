import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { formatPercent } from "@/lib/admin/format-currency";
import { cn } from "@/lib/utils";

interface KpiTileProps {
  label: string;
  value: string;
  /** % change vs the previous period; omit for tiles without a comparison. */
  change?: number | null;
  caption?: string;
}

export function KpiTile({ label, value, change, caption }: KpiTileProps) {
  const hasChange = change !== undefined;
  const flat = change === null || change === undefined || Math.abs(change) < 0.05;
  const up = (change ?? 0) > 0;
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-card sm:p-5">
      <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        {hasChange && (
          <span className={cn("inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold tabular-nums", flat ? "bg-muted text-muted-foreground" : up ? "bg-success/12 text-success-fg" : "bg-danger/12 text-danger-fg")}>
            <Icon className="h-3 w-3" aria-hidden />
            {change === null ? "n/a" : formatPercent(change ?? 0)}
          </span>
        )}
        {caption && <span className="text-muted-foreground">{caption}</span>}
      </div>
    </div>
  );
}
