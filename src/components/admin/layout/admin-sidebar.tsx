"use client";

import { ChevronDown, ExternalLink, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useId, useSyncExternalStore } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAdminSidebar } from "@/hooks/use-admin-sidebar";
import { ADMIN_BRAND, ADMIN_STORAGE_KEYS } from "@/lib/admin/constants";
import { ADMIN_NAV, isNavItemActive } from "@/lib/admin/nav";
import { createPersistentStore } from "@/lib/persistent-store";
import { cn } from "@/lib/utils";
import { SidebarMenuItem } from "./sidebar-menu-item";

/** Ids of nav groups the user has collapsed. */
const closedGroups = createPersistentStore<string[]>(ADMIN_STORAGE_KEYS.navGroups, []);

interface AdminSidebarProps {
  collapsed: boolean;
  /** Called after a link is followed (closes the mobile drawer). */
  onNavigate?: () => void;
  /** Show the collapse control (desktop rail only). */
  showCollapseToggle?: boolean;
}

export function BrandMark({ collapsed }: { collapsed: boolean }) {
  return (
    <Link
      href="/admin"
      aria-label={`${ADMIN_BRAND.name} admin — dashboard`}
      className={cn("flex min-w-0 items-center gap-3", collapsed && "justify-center")}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-burgundy font-heading text-lg text-white shadow-sm">
        D
      </span>
      {!collapsed && (
        <span className="min-w-0 leading-tight">
          <span className="block truncate font-heading text-[17px] uppercase tracking-[0.22em] text-brand-burgundy">
            {ADMIN_BRAND.name}
          </span>
          <span className="mt-0.5 inline-block rounded-full bg-brand-rose/15 px-2 py-px text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-burgundy">
            {ADMIN_BRAND.label}
          </span>
        </span>
      )}
    </Link>
  );
}

export function AdminSidebar({ collapsed, onNavigate, showCollapseToggle = false }: AdminSidebarProps) {
  const pathname = usePathname();
  const tab = useSearchParams().get("tab");
  const uid = useId();
  const { toggleCollapsed } = useAdminSidebar();
  const closed = useSyncExternalStore(closedGroups.subscribe, closedGroups.getSnapshot, closedGroups.getServerSnapshot);

  const toggleGroup = useCallback((id: string) => {
    const current = closedGroups.getSnapshot();
    closedGroups.set(current.includes(id) ? current.filter((g) => g !== id) : [...current, id]);
  }, []);

  return (
    <div className="flex h-full flex-col bg-white">
      <div className={cn("flex h-16 shrink-0 items-center border-b border-border", collapsed ? "px-3" : "px-5")}>
        <BrandMark collapsed={collapsed} />
      </div>

      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 [scrollbar-width:thin]">
        {ADMIN_NAV.map((group, gi) => {
          const isClosed = !collapsed && closed.includes(group.id);
          const hasActive = group.items.some((i) => isNavItemActive(i, pathname, tab));
          const single = group.items.length === 1;
          return (
            <div key={group.id} className={cn(gi > 0 && "mt-4")}>
              {collapsed ? (
                gi > 0 && <div aria-hidden className="mx-auto mb-3 h-px w-8 bg-border" />
              ) : single ? (
                <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {group.label}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={!isClosed}
                  aria-controls={`${uid}-group-${group.id}`}
                  className="mb-1.5 flex w-full items-center justify-between rounded-md px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span>{group.label}</span>
                  <span className="flex items-center gap-1.5">
                    {isClosed && hasActive && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand-rose" />}
                    <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", isClosed && "-rotate-90")} />
                  </span>
                </button>
              )}
              <ul
                id={`${uid}-group-${group.id}`}
                hidden={isClosed}
                className="space-y-0.5"
              >
                {group.items.map((item) => (
                  <li key={`${item.href}-${item.tab ?? ""}`}>
                    <SidebarMenuItem
                      item={item}
                      collapsed={collapsed}
                      active={isNavItemActive(item, pathname, tab)}
                      onNavigate={onNavigate}
                    />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className={cn("shrink-0 space-y-1 border-t border-border p-3", collapsed && "flex flex-col items-center")}>
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href="/"
                target="_blank"
                rel="noopener"
                aria-label="View storefront"
                className="flex h-10 w-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ExternalLink className="h-[18px] w-[18px]" strokeWidth={1.7} />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={10}>
              View storefront
            </TooltipContent>
          </Tooltip>
        ) : (
          <Link
            href="/"
            target="_blank"
            rel="noopener"
            className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-foreground/75 hover:bg-muted hover:text-foreground"
          >
            <ExternalLink className="h-[18px] w-[18px] text-muted-foreground" strokeWidth={1.7} />
            View storefront
          </Link>
        )}

        {showCollapseToggle &&
          (collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={toggleCollapsed}
                  aria-label="Expand sidebar"
                  className="flex h-10 w-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <PanelLeftOpen className="h-[18px] w-[18px]" strokeWidth={1.7} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={10}>
                Expand sidebar
              </TooltipContent>
            </Tooltip>
          ) : (
            <button
              type="button"
              onClick={toggleCollapsed}
              className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-foreground/75 hover:bg-muted hover:text-foreground"
            >
              <PanelLeftClose className="h-[18px] w-[18px] text-muted-foreground" strokeWidth={1.7} />
              Collapse sidebar
            </button>
          ))}
      </div>
    </div>
  );
}

export function SidebarSkeleton({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="flex h-full flex-col bg-white" aria-hidden>
      <div className={cn("flex h-16 items-center border-b border-border", collapsed ? "px-3" : "px-5")}>
        <BrandMark collapsed={collapsed} />
      </div>
      <div className="space-y-2 p-4">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="h-10 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    </div>
  );
}
