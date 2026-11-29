"use client";

import { Eye, Printer } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/admin/format-currency";
import { formatDate } from "@/lib/admin/format-date";
import type { AdminOrder, OrderStatus } from "@/types/admin/order";
import { OrderStatusMenu } from "./order-status-menu";

interface OrderTableProps {
  orders: AdminOrder[];
  onStatusChange: (order: AdminOrder, next: OrderStatus) => void;
  onPrint: (order: AdminOrder) => void;
  empty?: ReactNode;
}

export function OrderTable({ orders, onStatusChange, onPrint, empty }: OrderTableProps) {
  const columns: Column<AdminOrder>[] = [
    {
      id: "id",
      header: "Order",
      sortValue: (o) => o.id,
      cell: (o) => (
        <div>
          <Link href={`/admin/orders/${o.id}`} className="-my-1.5 block py-1.5 font-semibold tabular-nums hover:text-brand-burgundy">
            #{o.id}
          </Link>
          {o.channel === "wholesale" && <span className="text-xs font-medium text-brand-burgundy">Wholesale</span>}
        </div>
      ),
    },
    {
      id: "customer",
      header: "Customer",
      sortValue: (o) => o.customerName,
      className: "min-w-[10rem]",
      cell: (o) => (
        <div className="min-w-0">
          <p className="max-w-[12rem] truncate font-medium">{o.customerName}</p>
          <p className="max-w-[12rem] truncate text-xs text-muted-foreground">{o.customerEmail}</p>
        </div>
      ),
    },
    { id: "date", header: "Date", sortValue: (o) => o.createdAt, cell: (o) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(o.createdAt)}</span> },
    {
      id: "items",
      header: "Items",
      align: "right",
      sortValue: (o) => o.items.reduce((s, i) => s + i.quantity, 0),
      cell: (o) => <span className="tabular-nums">{o.items.reduce((s, i) => s + i.quantity, 0)}</span>,
    },
    { id: "total", header: "Total", align: "right", sortValue: (o) => o.total, cell: (o) => <span className="font-semibold tabular-nums">{formatCurrency(o.total)}</span> },
    {
      id: "payment",
      header: "Payment",
      sortValue: (o) => o.paymentStatus,
      cell: (o) => (
        <div className="space-y-1">
          <StatusBadge status={o.paymentStatus} />
          <p className="whitespace-nowrap text-xs text-muted-foreground">{o.paymentMethod}</p>
        </div>
      ),
    },
    { id: "status", header: "Status", sortValue: (o) => o.status, cell: (o) => <StatusBadge status={o.status} /> },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (o) => (
        <div className="flex justify-end gap-1">
          <Button asChild variant="ghost" size="icon" className="h-9 w-9">
            <Link href={`/admin/orders/${o.id}`} aria-label={`View order ${o.id}`}>
              <Eye />
            </Link>
          </Button>
          <OrderStatusMenu status={o.status} orderId={o.id} onChange={(s) => onStatusChange(o, s)} label="Status" />
          <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Print invoice for order ${o.id}`} disabled={o.paymentStatus === "failed"} onClick={() => onPrint(o)}>
            <Printer />
          </Button>
        </div>
      ),
    },
  ];

  return <DataTable columns={columns} data={orders} getRowId={(o) => o.id} caption="Orders" minWidth={980} defaultSort={{ id: "date", dir: "desc" }} empty={empty} />;
}
