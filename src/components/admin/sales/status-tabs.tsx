"use client";

import { cn } from "@/lib/utils";

interface StatusTabsProps<T extends string> {
  tabs: { key: T; label: string; count?: number }[];
  value: T;
  onChange: (key: T) => void;
  label: string;
}

/** Horizontally scrollable status tabs with counts (used by sales pages). */
export function StatusTabs<T extends string>({ tabs, value, onChange, label }: StatusTabsProps<T>) {
  return (
    <div className="scrollbar-none overflow-x-auto border-b border-border px-2 sm:px-4">
      <div role="tablist" aria-label={label} className="flex min-w-max gap-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={value === t.key}
            onClick={() => onChange(t.key)}
            className={cn(
              "relative flex h-12 items-center gap-2 whitespace-nowrap px-3 text-sm font-medium transition-colors",
              value === t.key ? "text-brand-burgundy after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand-burgundy" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span className={cn("rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums", value === t.key ? "bg-brand-rose/20 text-brand-burgundy" : "bg-muted text-muted-foreground")}>{t.count}</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
