"use client";

import { Megaphone, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { ConfirmDialog } from "@/components/admin/common/confirm-dialog";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { SearchInput } from "@/components/admin/common/search-input";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { categoriesDemo } from "@/data/admin/categories";
import { collectionsDemo } from "@/data/admin/collections";
import { offersDemo } from "@/data/admin/marketing";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { DEMO_TODAY } from "@/lib/admin/constants";
import { nextId } from "@/lib/admin/demo-storage";
import { formatCurrency } from "@/lib/admin/format-currency";
import { formatDate } from "@/lib/admin/format-date";
import { scheduleStatus, type AdminOffer } from "@/types/admin/marketing";
import { OfferDialog, type AppliesOption } from "./offer-dialog";

export function OffersPanel() {
  const offers = useDemoCollection(offersDemo);
  const { items: categories } = useDemoCollection(categoriesDemo);
  const { items: collections } = useDemoCollection(collectionsDemo);
  const { toast } = useAdminToast();
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<{ offer?: AdminOffer } | null>(null);
  const [toDelete, setToDelete] = useState<AdminOffer | null>(null);

  const options = useMemo<AppliesOption[]>(
    () => [
      { value: "all", label: "Everything" },
      ...categories.filter((c) => c.parentId === null && c.kind === "regular").map((c) => ({ value: c.slug, label: `Category: ${c.name}` })),
      ...collections.map((c) => ({ value: c.id, label: `Collection: ${c.name}` })),
    ],
    [categories, collections],
  );
  const labelFor = (v: string) => options.find((o) => o.value === v)?.label.replace(/^\w+: /, "") ?? v;

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return offers.items.filter((o) => !q || `${o.name} ${o.badge}`.toLowerCase().includes(q));
  }, [offers.items, query]);

  const save = (data: Omit<AdminOffer, "id">, id?: string) => {
    if (id) offers.update(id, data);
    else offers.add({ id: nextId("OFR", offers.items, 0), ...data });
    toast({ title: id ? "Offer updated (demo)" : "Offer created (demo)", description: data.name, tone: "success" });
  };

  const columns: Column<AdminOffer>[] = [
    {
      id: "name",
      header: "Offer",
      sortValue: (o) => o.name,
      className: "min-w-[14rem]",
      cell: (o) => (
        <div className="min-w-0">
          <p className="font-medium">{o.name}</p>
          <p className="max-w-[18rem] truncate text-xs text-muted-foreground">{o.description}</p>
        </div>
      ),
    },
    { id: "badge", header: "Badge", cell: (o) => <StatusBadge tone="rose" dot={false}>{o.badge}</StatusBadge> },
    {
      id: "deal",
      header: "Deal",
      sortValue: (o) => o.kind,
      cell: (o) => <span className="whitespace-nowrap">{o.kind === "free-shipping" ? "Free shipping" : o.kind === "percent" ? `${o.value}% off` : `${formatCurrency(o.value)} off`}</span>,
    },
    { id: "applies", header: "Applies to", sortValue: (o) => labelFor(o.appliesTo), cell: (o) => <span className="whitespace-nowrap">{labelFor(o.appliesTo)}</span> },
    { id: "valid", header: "Valid", sortValue: (o) => o.endsAt, cell: (o) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(o.startsAt)} – {formatDate(o.endsAt)}</span> },
    { id: "status", header: "Status", sortValue: (o) => scheduleStatus(o, DEMO_TODAY), cell: (o) => <StatusBadge status={scheduleStatus(o, DEMO_TODAY)} /> },
    {
      id: "active",
      header: "On",
      cell: (o) => (
        <Switch
          checked={o.active}
          aria-label={`${o.active ? "Deactivate" : "Activate"} ${o.name}`}
          className="data-[state=checked]:bg-brand-burgundy"
          onCheckedChange={(v) => {
            offers.update(o.id, { active: v });
            toast({ title: `${o.name} ${v ? "activated" : "paused"} (demo)`, tone: "info" });
          }}
        />
      ),
    },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (o) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={`Edit ${o.name}`} onClick={() => setDialog({ offer: o })}>
            <Pencil />
          </Button>
          <Button variant="ghost" size="icon" className="h-9 w-9 text-danger-fg hover:bg-danger/10 hover:text-danger-fg" aria-label={`Delete ${o.name}`} onClick={() => setToDelete(o)}>
            <Trash2 />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
        <SearchInput value={query} onChange={setQuery} placeholder="Search offers…" label="Search offers" className="sm:max-w-sm sm:flex-1" />
        <Button className="h-10 sm:ml-auto" onClick={() => setDialog({})}>
          <Plus /> Create offer
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={list}
        getRowId={(o) => o.id}
        caption="Promotional offers"
        minWidth={1040}
        defaultSort={{ id: "valid", dir: "desc" }}
        empty={<EmptyState icon={Megaphone} title="No offers" description="Create an offer to promote a category or collection." action={<Button onClick={() => setDialog({})}>Create offer</Button>} />}
      />
      <OfferDialog state={dialog} options={options} onClose={() => setDialog(null)} onSave={save} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(v) => !v && setToDelete(null)}
        tone="danger"
        title={`Delete “${toDelete?.name}”?`}
        description="This only affects demo data in your browser."
        confirmLabel="Delete offer"
        onConfirm={() => {
          if (toDelete) {
            offers.remove(toDelete.id);
            toast({ title: `${toDelete.name} deleted (demo)`, tone: "info" });
          }
          setToDelete(null);
        }}
      />
    </>
  );
}
