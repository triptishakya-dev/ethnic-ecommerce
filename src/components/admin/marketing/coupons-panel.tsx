"use client";

import { Pencil, Plus, TicketPercent, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { ConfirmDialog } from "@/components/admin/common/confirm-dialog";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { SearchInput } from "@/components/admin/common/search-input";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ordersDemo } from "@/data/admin/orders";
import { couponsDemo } from "@/data/admin/marketing";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { DEMO_TODAY } from "@/lib/admin/constants";
import { nextId } from "@/lib/admin/demo-storage";
import { formatCurrency } from "@/lib/admin/format-currency";
import { formatDate } from "@/lib/admin/format-date";
import { scheduleStatus, type AdminCoupon } from "@/types/admin/marketing";
import { CouponDialog } from "./coupon-dialog";

export function CouponsPanel() {
  const coupons = useDemoCollection(couponsDemo);
  const orders = useDemoCollection(ordersDemo);
  const { toast } = useAdminToast();
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<{ coupon?: AdminCoupon } | null>(null);
  const [toDelete, setToDelete] = useState<AdminCoupon | null>(null);

  const usage = useMemo(() => {
    const map = new Map<string, number>();
    orders.items.forEach((o) => o.couponCode && map.set(o.couponCode, (map.get(o.couponCode) ?? 0) + 1));
    return map;
  }, [orders.items]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return coupons.items.filter((c) => !q || `${c.code} ${c.description}`.toLowerCase().includes(q));
  }, [coupons.items, query]);

  const save = (data: Omit<AdminCoupon, "id">, id?: string) => {
    if (id) coupons.update(id, data);
    else coupons.add({ id: nextId("CPN", coupons.items, 0), ...data });
    toast({ title: id ? "Coupon updated (demo)" : "Coupon created (demo)", description: data.code, tone: "success" });
  };

  const columns: Column<AdminCoupon>[] = [
    {
      id: "code",
      header: "Coupon",
      sortValue: (c) => c.code,
      className: "min-w-[14rem]",
      cell: (c) => (
        <div className="min-w-0">
          <p className="font-semibold tracking-wide">{c.code}</p>
          <p className="max-w-[18rem] truncate text-xs text-muted-foreground">{c.description}</p>
        </div>
      ),
    },
    {
      id: "discount",
      header: "Discount",
      sortValue: (c) => c.value,
      cell: (c) => (
        <span className="whitespace-nowrap">
          {c.type === "percent" ? `${c.value}%` : formatCurrency(c.value)}
          {c.maxDiscount ? <span className="text-xs text-muted-foreground"> up to {formatCurrency(c.maxDiscount)}</span> : null}
        </span>
      ),
    },
    { id: "min", header: "Min. order", align: "right", sortValue: (c) => c.minSubtotal ?? 0, cell: (c) => <span className="tabular-nums text-muted-foreground">{c.minSubtotal ? formatCurrency(c.minSubtotal) : "—"}</span> },
    {
      id: "used",
      header: "Used",
      align: "right",
      sortValue: (c) => usage.get(c.code) ?? 0,
      cell: (c) => (
        <span className="whitespace-nowrap tabular-nums">
          {usage.get(c.code) ?? 0}
          {c.usageLimit ? <span className="text-muted-foreground"> / {c.usageLimit}</span> : null}
        </span>
      ),
    },
    { id: "valid", header: "Valid", sortValue: (c) => c.endsAt, cell: (c) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(c.startsAt)} – {formatDate(c.endsAt)}</span> },
    { id: "status", header: "Status", sortValue: (c) => scheduleStatus(c, DEMO_TODAY), cell: (c) => <StatusBadge status={scheduleStatus(c, DEMO_TODAY)} /> },
    {
      id: "active",
      header: "On",
      cell: (c) => (
        <Switch
          checked={c.active}
          aria-label={`${c.active ? "Deactivate" : "Activate"} ${c.code}`}
          className="data-[state=checked]:bg-brand-burgundy"
          onCheckedChange={(v) => {
            coupons.update(c.id, { active: v });
            toast({ title: `${c.code} ${v ? "activated" : "paused"} (demo)`, tone: "info" });
          }}
        />
      ),
    },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (c) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Edit ${c.code}`} onClick={() => setDialog({ coupon: c })}>
            <Pencil />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-danger-fg hover:bg-danger/10 hover:text-danger-fg" aria-label={`Delete ${c.code}`} onClick={() => setToDelete(c)}>
            <Trash2 />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
        <SearchInput value={query} onChange={setQuery} placeholder="Search coupon code…" label="Search coupons" className="sm:max-w-sm sm:flex-1" />
        <Button className="h-10 sm:ml-auto" onClick={() => setDialog({})}>
          <Plus /> Create coupon
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={list}
        getRowId={(c) => c.id}
        caption="Coupons"
        minWidth={1040}
        defaultSort={{ id: "valid", dir: "desc" }}
        empty={<EmptyState icon={TicketPercent} title="No coupons" description="Create a coupon to offer customers a discount." action={<Button onClick={() => setDialog({})}>Create coupon</Button>} />}
      />
      <CouponDialog state={dialog} existing={coupons.items} onClose={() => setDialog(null)} onSave={save} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(v) => !v && setToDelete(null)}
        tone="danger"
        title={`Delete ${toDelete?.code}?`}
        description="Past orders keep their discount. This only affects demo data in your browser."
        confirmLabel="Delete coupon"
        onConfirm={() => {
          if (toDelete) {
            coupons.remove(toDelete.id);
            toast({ title: `${toDelete.code} deleted (demo)`, tone: "info" });
          }
          setToDelete(null);
        }}
      />
    </>
  );
}
