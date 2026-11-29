"use client";

import { Bell, CheckCheck, MessageSquareText, Package, ShoppingCart, Star, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useCallback, useSyncExternalStore } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { notificationFeed } from "@/data/admin/notifications";
import { useHydrated } from "@/hooks/use-hydrated";
import { ADMIN_STORAGE_KEYS } from "@/lib/admin/constants";
import { createPersistentStore } from "@/lib/persistent-store";
import { cn } from "@/lib/utils";
import type { NotificationKind } from "@/types/admin/admin";

/** Ids of notifications the admin has read (shared with the full notifications page). */
export const readStore = createPersistentStore<string[]>(ADMIN_STORAGE_KEYS.notificationsRead, []);

const kindIcon: Record<NotificationKind, typeof Bell> = {
  order: ShoppingCart,
  stock: Package,
  enquiry: MessageSquareText,
  review: Star,
  system: TriangleAlert,
};

export function NotificationsMenu() {
  const readIds = useSyncExternalStore(readStore.subscribe, readStore.getSnapshot, readStore.getServerSnapshot);
  const hydrated = useHydrated();

  const isRead = (id: string, seed: boolean) => seed || readIds.includes(id);
  const unread = hydrated ? notificationFeed.filter((n) => !isRead(n.id, n.read)).length : 0;

  const markRead = useCallback((id: string) => {
    const cur = readStore.getSnapshot();
    if (!cur.includes(id)) readStore.set([...cur, id]);
  }, []);
  const markAll = useCallback(() => readStore.set(notificationFeed.map((n) => n.id)), []);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
          className="relative flex h-10 w-10 items-center justify-center rounded-lg text-foreground/75 transition-colors hover:bg-muted hover:text-foreground"
        >
          <Bell className="h-[19px] w-[19px]" strokeWidth={1.7} />
          {unread > 0 && (
            <span className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-burgundy px-1 text-[10px] font-semibold tabular-nums text-white ring-2 ring-white">
              {unread}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-[min(22rem,calc(100vw-1.5rem))] p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm font-semibold">Notifications</p>
          <button
            type="button"
            onClick={markAll}
            disabled={unread === 0}
            className="flex items-center gap-1.5 text-xs font-medium text-brand-burgundy disabled:text-muted-foreground"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </button>
        </div>
        <ul className="max-h-[22rem] divide-y divide-border overflow-y-auto">
          {notificationFeed.map((n) => {
            const read = hydrated && isRead(n.id, n.read);
            const Icon = kindIcon[n.kind];
            const body = (
              <>
                <span className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", read ? "bg-muted text-muted-foreground" : "bg-brand-rose/15 text-brand-burgundy")}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-sm", read ? "text-foreground/70" : "font-medium text-foreground")}>{n.title}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{n.body}</span>
                  <span className="mt-1 block text-[11px] text-muted-foreground">{n.time}</span>
                </span>
                {!read && <span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-rose" />}
              </>
            );
            return (
              <li key={n.id}>
                {n.href ? (
                  <Link href={n.href} onClick={() => markRead(n.id)} className="flex gap-3 px-4 py-3 transition-colors hover:bg-muted/60">
                    {body}
                  </Link>
                ) : (
                  <div className="flex gap-3 px-4 py-3">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
        <div className="border-t border-border p-2">
          <Link href="/admin/notifications" className="flex h-10 items-center justify-center rounded-lg text-sm font-medium text-brand-burgundy hover:bg-accent">
            View all notifications
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
