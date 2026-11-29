"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { enquiriesDemo } from "@/data/admin/wholesale";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { relativeDay } from "@/lib/admin/format-date";

export function WholesaleEnquiriesWidget() {
  const { items } = useDemoCollection(enquiriesDemo);
  const latest = useMemo(() => [...items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5), [items]);
  const open = items.filter((e) => e.status === "new").length;

  return (
    <AdminCard
      title="Latest wholesale enquiries"
      description={`${open} awaiting a reply`}
      flush
      action={
        <Link href="/admin/wholesale?tab=enquiries" className="hit-area text-xs font-medium text-brand-burgundy hover:underline">
          View all
        </Link>
      }
    >
      <ul className="divide-y divide-border">
        {latest.map((e) => (
          <li key={e.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{e.businessName}</span>
              <span className="block truncate text-xs text-muted-foreground">
                {e.quantity} pcs · {e.city} · {relativeDay(e.date)}
              </span>
            </span>
            <StatusBadge status={e.status} />
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}
