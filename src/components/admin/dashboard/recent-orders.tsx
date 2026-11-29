"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ordersDemo } from "@/data/admin/orders";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { formatCurrency } from "@/lib/admin/format-currency";
import { relativeDay } from "@/lib/admin/format-date";

export function RecentOrders() {
  const { items } = useDemoCollection(ordersDemo);
  const recent = useMemo(() => [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6), [items]);

  return (
    <AdminCard
      title="Recent orders"
      description="Latest orders across retail and wholesale"
      flush
      action={
        <Link href="/admin/orders" className="hit-area text-xs font-medium text-brand-burgundy hover:underline">
          View all
        </Link>
      }
    >
      <Table className="min-w-[520px] text-sm">
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="h-10 px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Order</TableHead>
            <TableHead className="h-10 px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Customer</TableHead>
            <TableHead className="h-10 px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Date</TableHead>
            <TableHead className="h-10 px-4 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">Amount</TableHead>
            <TableHead className="h-10 px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {recent.map((o) => (
            <TableRow key={o.id} className="border-border">
              <TableCell className="px-4 py-3">
                <Link href={`/admin/orders/${o.id}`} className="hit-area font-medium text-brand-burgundy hover:underline">
                  {o.id}
                </Link>
                {o.channel === "wholesale" && <span className="ml-2 rounded bg-info/14 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-info-fg">B2B</span>}
              </TableCell>
              <TableCell className="max-w-[10rem] truncate px-4 py-3">{o.customerName}</TableCell>
              <TableCell className="whitespace-nowrap px-4 py-3 text-muted-foreground">{relativeDay(o.createdAt)}</TableCell>
              <TableCell className="px-4 py-3 text-right font-medium tabular-nums">{formatCurrency(o.total)}</TableCell>
              <TableCell className="px-4 py-3">
                <StatusBadge status={o.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </AdminCard>
  );
}
