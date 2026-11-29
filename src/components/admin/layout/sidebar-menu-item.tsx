"use client";

import Link from "next/link";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { AdminNavItem } from "@/types/admin/admin";

interface SidebarMenuItemProps {
  item: AdminNavItem;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}

export function SidebarMenuItem({ item, active, collapsed, onNavigate }: SidebarMenuItemProps) {
  const Icon = item.icon;
  const href = item.tab ? `${item.href}?tab=${item.tab}` : item.href;

  const link = (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={cn(
        "group relative flex h-10 items-center rounded-lg text-sm font-medium transition-colors",
        collapsed ? "mx-auto w-11 justify-center" : "gap-3 px-3",
        active
          ? "bg-brand-rose/12 text-brand-burgundy"
          : "text-foreground/75 hover:bg-muted hover:text-foreground",
      )}
    >
      {active && (
        <span aria-hidden className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand-rose" />
      )}
      <Icon
        className={cn("h-[18px] w-[18px] shrink-0", active ? "text-brand-burgundy" : "text-muted-foreground group-hover:text-foreground")}
        strokeWidth={active ? 2 : 1.7}
      />
      {!collapsed && <span className="truncate">{item.label}</span>}
      {!collapsed && item.badge && (
        <span className="ml-auto rounded-full bg-brand-rose/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-brand-burgundy">
          {item.badge}
        </span>
      )}
      {collapsed && item.badge && (
        <span aria-hidden className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-rose ring-2 ring-white" />
      )}
    </Link>
  );

  if (!collapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={10}>
        {item.label}
        {item.badge ? ` (${item.badge})` : ""}
      </TooltipContent>
    </Tooltip>
  );
}
