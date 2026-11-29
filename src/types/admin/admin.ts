import type { LucideIcon } from "lucide-react";

export interface AdminNavItem {
  label: string;
  /** Path without query string. */
  href: string;
  icon: LucideIcon;
  /** Items that share a page and differ by `?tab=`. */
  tab?: string;
  /** The tab shown when the URL has no `tab` param. */
  defaultTab?: boolean;
  /** Static demo badge, e.g. a count of items needing attention. */
  badge?: string;
  /** Extra route prefixes that should also highlight this item (e.g. detail pages). */
  matchPrefixes?: string[];
}

export interface AdminNavGroup {
  id: string;
  label: string;
  items: AdminNavItem[];
}

export type NotificationKind = "order" | "stock" | "enquiry" | "review" | "system";

export interface AdminNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  /** Pre-formatted relative time, so rendering never depends on the real clock. */
  time: string;
  href?: string;
  read: boolean;
}

export interface Crumb {
  label: string;
  href?: string;
}
