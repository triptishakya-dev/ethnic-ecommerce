"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { customersDemo } from "@/data/admin/customers";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { relativeDay } from "@/lib/admin/format-date";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function RecentCustomers() {
  const { items } = useDemoCollection(customersDemo);
  const recent = useMemo(() => [...items].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)).slice(0, 5), [items]);

  return (
    <AdminCard
      title="Recent customers"
      flush
      action={
        <Link href="/admin/customers" className="hit-area text-xs font-medium text-brand-burgundy hover:underline">
          View all
        </Link>
      }
    >
      <ul className="divide-y divide-border">
        {recent.map((c) => (
          <li key={c.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
            <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-rose/18 text-xs font-semibold text-brand-burgundy">
              {initials(c.businessName ?? c.name)}
            </span>
            <span className="min-w-0 flex-1">
              <Link href={`/admin/customers/${c.id}`} className="hit-area block truncate text-sm font-medium hover:text-brand-burgundy">
                {c.businessName ?? c.name}
              </Link>
              <span className="block truncate text-xs text-muted-foreground">
                {c.addresses[0]?.city} · joined {relativeDay(c.joinedAt).toLowerCase()}
              </span>
            </span>
            <StatusBadge tone={c.type === "wholesale" ? "info" : "neutral"} dot={false}>
              {c.type === "wholesale" ? "Wholesale" : "Retail"}
            </StatusBadge>
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}
