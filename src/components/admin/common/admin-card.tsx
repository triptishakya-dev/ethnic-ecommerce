import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AdminCardProps {
  title?: string;
  description?: string;
  /** Right-aligned header content (filters, buttons...). */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  /** Remove body padding (tables, full-bleed content). */
  flush?: boolean;
}

export function AdminCard({ title, description, action, children, className, contentClassName, flush }: AdminCardProps) {
  return (
    <section className={cn("min-w-0 rounded-xl border border-border bg-card shadow-card", className)}>
      {(title || action) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
          <div className="min-w-0">
            {title && <h2 className="text-[15px] font-semibold text-foreground">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
          </div>
          {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
        </header>
      )}
      <div className={cn(!flush && "p-4 sm:p-5", contentClassName)}>{children}</div>
    </section>
  );
}
