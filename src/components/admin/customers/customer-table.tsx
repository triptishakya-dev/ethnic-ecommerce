"use client";

import { Eye } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { Button } from "@/components/ui/button";
import { EMPTY_STATS, type CustomerStats } from "@/lib/admin/customer-stats";
import { formatCurrency } from "@/lib/admin/format-currency";
import { formatDate } from "@/lib/admin/format-date";
import type { AdminCustomer } from "@/types/admin/customer";

interface CustomerTableProps {
  customers: AdminCustomer[];
  stats: Map<string, CustomerStats>;
  empty?: ReactNode;
  /** Wholesale view shows business details instead of the type column. */
  variant?: "all" | "wholesale";
}

export function CustomerTable({ customers, stats, empty, variant = "all" }: CustomerTableProps) {
  const get = (c: AdminCustomer) => stats.get(c.id) ?? EMPTY_STATS;
  const city = (c: AdminCustomer) => c.addresses[0]?.city ?? "—";

  const columns: Column<AdminCustomer>[] = [
    {
      id: "name",
      header: variant === "wholesale" ? "Business" : "Customer",
      sortValue: (c) => c.businessName ?? c.name,
      className: "min-w-[12rem]",
      cell: (c) => (
        <div className="min-w-0">
          <Link href={`/admin/customers/${c.id}`} className="-my-1.5 block max-w-[15rem] truncate py-1.5 font-medium hover:text-brand-burgundy">
            {c.businessName ?? c.name}
          </Link>
          <p className="max-w-[15rem] truncate text-xs text-muted-foreground">{variant === "wholesale" ? (c.contactPerson ?? c.name) : c.email}</p>
        </div>
      ),
    },
    variant === "wholesale"
      ? { id: "gstin", header: "GSTIN", cell: (c: AdminCustomer) => <span className="whitespace-nowrap tabular-nums text-muted-foreground">{c.gstin ?? "—"}</span> }
      : {
          id: "type",
          header: "Type",
          sortValue: (c: AdminCustomer) => c.type,
          cell: (c: AdminCustomer) => <StatusBadge tone={c.type === "wholesale" ? "rose" : "neutral"}>{c.type === "wholesale" ? "Wholesale" : "Retail"}</StatusBadge>,
        },
    { id: "phone", header: "Phone", cell: (c) => <span className="whitespace-nowrap text-muted-foreground">{c.phone}</span> },
    { id: "city", header: "City", sortValue: city, cell: (c) => <span className="whitespace-nowrap">{city(c)}</span> },
    { id: "orders", header: "Orders", align: "right", sortValue: (c) => get(c).orders, cell: (c) => <span className="tabular-nums">{get(c).orders}</span> },
    { id: "spent", header: "Total spent", align: "right", sortValue: (c) => get(c).spent, cell: (c) => <span className="font-semibold tabular-nums">{formatCurrency(get(c).spent)}</span> },
    { id: "joined", header: "Joined", sortValue: (c) => c.joinedAt, cell: (c) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(c.joinedAt)}</span> },
    { id: "status", header: "Status", sortValue: (c) => c.status ?? "active", cell: (c) => <StatusBadge status={c.status ?? "active"} /> },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (c) => (
        <Button asChild variant="ghost" size="icon" className="h-9 w-9">
          <Link href={`/admin/customers/${c.id}`} aria-label={`View ${c.businessName ?? c.name}`}>
            <Eye />
          </Link>
        </Button>
      ),
    },
  ];

  return <DataTable columns={columns} data={customers} getRowId={(c) => c.id} caption={variant === "wholesale" ? "Wholesale customers" : "Customers"} minWidth={960} defaultSort={{ id: "joined", dir: "desc" }} empty={empty} />;
}
