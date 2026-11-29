import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral" | "rose";

const toneClass: Record<StatusTone, string> = {
  success: "bg-success/12 text-success-fg",
  warning: "bg-warning/18 text-warning-fg",
  danger: "bg-danger/12 text-danger-fg",
  info: "bg-info/14 text-info-fg",
  neutral: "bg-muted text-muted-foreground",
  rose: "bg-brand-rose/16 text-brand-burgundy",
};

const dotClass: Record<StatusTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  neutral: "bg-muted-foreground/60",
  rose: "bg-brand-rose",
};

/** Maps domain statuses (orders, payments, stock, returns, reviews...) to a colour tone. */
export const STATUS_TONES: Record<string, StatusTone> = {
  // order fulfilment
  pending: "warning",
  confirmed: "info",
  processing: "info",
  packed: "rose",
  shipped: "info",
  delivered: "success",
  cancelled: "danger",
  // payment
  paid: "success",
  failed: "danger",
  refunded: "neutral",
  "partially-refunded": "warning",
  cod: "neutral",
  // stock
  "in-stock": "success",
  "low-stock": "warning",
  "out-of-stock": "danger",
  // generic
  active: "success",
  inactive: "neutral",
  draft: "neutral",
  scheduled: "info",
  expired: "neutral",
  // moderation / workflow
  approved: "success",
  rejected: "danger",
  hidden: "neutral",
  requested: "warning",
  "in-transit": "info",
  received: "info",
  completed: "success",
  contacted: "info",
  new: "rose",
  sent: "success",
  waiting: "warning",
  available: "success",
  unavailable: "danger",
  issued: "success",
  void: "neutral",
};

export function statusLabel(status: string): string {
  const s = status.replace(/-/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

interface StatusBadgeProps {
  /** Known status key — tone and label are derived from it. */
  status?: string;
  tone?: StatusTone;
  children?: ReactNode;
  dot?: boolean;
  className?: string;
}

export function StatusBadge({ status, tone, children, dot = true, className }: StatusBadgeProps) {
  const resolved: StatusTone = tone ?? (status ? STATUS_TONES[status] ?? "neutral" : "neutral");
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium leading-none",
        toneClass[resolved],
        className,
      )}
    >
      {dot && <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", dotClass[resolved])} />}
      {children ?? (status ? statusLabel(status) : null)}
    </span>
  );
}
