"use client";

import { BellOff, CheckCheck, MessageSquareText, Package, ShoppingCart, Star, TriangleAlert, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { EmptyState } from "@/components/admin/common/empty-state";
import { readStore } from "@/components/admin/layout/notifications-menu";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { notificationFeed, notificationHistory } from "@/data/admin/notifications";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";
import type { AdminNotification, NotificationKind } from "@/types/admin/admin";

const ICONS: Record<NotificationKind, LucideIcon> = { order: ShoppingCart, stock: Package, enquiry: MessageSquareText, review: Star, system: TriangleAlert };
const LABELS: Record<NotificationKind, string> = { order: "Orders", stock: "Stock", enquiry: "Enquiries", review: "Reviews", system: "System" };
const ALL = [...notificationFeed, ...notificationHistory];

export function ActivityPanel() {
  const readIds = useSyncExternalStore(readStore.subscribe, readStore.getSnapshot, readStore.getServerSnapshot);
  const hydrated = useHydrated();
  const [kind, setKind] = useState<"all" | NotificationKind>("all");
  const [unreadOnly, setUnreadOnly] = useState(false);

  const isRead = (n: AdminNotification) => n.read || (hydrated && readIds.includes(n.id));
  const unread = ALL.filter((n) => !isRead(n)).length;

  const list = useMemo(() => ALL.filter((n) => (kind === "all" || n.kind === kind) && (!unreadOnly || !isRead(n))), [kind, unreadOnly, readIds, hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  const markRead = (id: string) => {
    const cur = readStore.getSnapshot();
    if (!cur.includes(id)) readStore.set([...cur, id]);
  };

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
        <Select value={kind} onValueChange={(v) => setKind(v as "all" | NotificationKind)}>
          <SelectTrigger aria-label="Notification type" className="h-10 w-full bg-white sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {(Object.keys(LABELS) as NotificationKind[]).map((k) => (
              <SelectItem key={k} value={k}>
                {LABELS[k]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <label className="-my-1 flex items-center gap-2 py-3 text-sm">
          <input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} className="h-4 w-4 accent-[#783b50]" />
          Unread only <span className="text-muted-foreground tabular-nums">({unread})</span>
        </label>
        <Button variant="outline" className="h-10 bg-white sm:ml-auto" disabled={unread === 0} onClick={() => readStore.set(ALL.map((n) => n.id))}>
          <CheckCheck /> Mark all as read
        </Button>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={BellOff} title="Nothing here" description="No notifications match these filters." />
      ) : (
        <ul className="divide-y divide-border">
          {list.map((n) => {
            const Icon = ICONS[n.kind];
            const read = isRead(n);
            const body = (
              <>
                <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", read ? "bg-muted text-muted-foreground" : "bg-brand-rose/16 text-brand-burgundy")}>
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-sm", read ? "font-medium" : "font-semibold")}>{n.title}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{n.body}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1.5 text-xs text-muted-foreground">
                  {n.time}
                  {!read && <span className="h-2 w-2 rounded-full bg-brand-burgundy" aria-label="Unread" />}
                </span>
              </>
            );
            const cls = "flex items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-muted/40 sm:px-5";
            return (
              <li key={n.id}>
                {n.href ? (
                  <Link href={n.href} onClick={() => markRead(n.id)} className={cls}>
                    {body}
                  </Link>
                ) : (
                  <button type="button" onClick={() => markRead(n.id)} className={cn(cls, "w-full")}>
                    {body}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
