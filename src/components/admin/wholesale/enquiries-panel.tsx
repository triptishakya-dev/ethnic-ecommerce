"use client";

import { Inbox, Mail, MapPin, Phone } from "lucide-react";
import { useMemo, useState } from "react";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { SearchInput } from "@/components/admin/common/search-input";
import { StatusBadge, statusLabel } from "@/components/admin/common/status-badge";
import { StatusTabs } from "@/components/admin/sales/status-tabs";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { customersDemo } from "@/data/admin/customers";
import { enquiriesDemo } from "@/data/admin/wholesale";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { nextId } from "@/lib/admin/demo-storage";
import { formatDate } from "@/lib/admin/format-date";
import { nowStamp } from "@/lib/admin/order-actions";
import type { EnquiryStatus, WholesaleEnquiry } from "@/types/admin/customer";

type Tab = "all" | EnquiryStatus;
const STATUSES: EnquiryStatus[] = ["new", "contacted", "approved", "rejected"];

export function EnquiriesPanel() {
  const enquiries = useDemoCollection(enquiriesDemo);
  const customers = useDemoCollection(customersDemo);
  const { toast } = useAdminToast();
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const open = enquiries.items.find((e) => e.id === openId) ?? null;

  const setStatus = (e: WholesaleEnquiry, status: EnquiryStatus) => {
    enquiries.update(e.id, { status });
    let description: string | undefined;
    if (status === "approved" && !customers.items.some((c) => c.email.toLowerCase() === e.email.toLowerCase())) {
      customers.add({
        id: nextId("CUS", customers.items, 2000),
        name: e.contactPerson,
        email: e.email,
        phone: e.phone,
        type: "wholesale",
        joinedAt: nowStamp().slice(0, 10),
        addresses: [],
        notes: `Created from enquiry ${e.id} (demo).`,
        businessName: e.businessName,
        contactPerson: e.contactPerson,
        status: "active",
      });
      description = "A wholesale account was added to Wholesale customers.";
    }
    toast({ title: `${e.businessName}: ${statusLabel(status).toLowerCase()} (demo)`, description, tone: status === "rejected" ? "info" : "success" });
  };

  const tabs = [{ key: "all" as Tab, label: "All", count: enquiries.items.length }, ...STATUSES.map((s) => ({ key: s as Tab, label: statusLabel(s), count: enquiries.items.filter((e) => e.status === s).length }))];

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enquiries.items.filter((e) => (tab === "all" || e.status === tab) && (!q || `${e.businessName} ${e.contactPerson} ${e.city} ${e.email}`.toLowerCase().includes(q)));
  }, [enquiries.items, tab, query]);

  const columns: Column<WholesaleEnquiry>[] = [
    {
      id: "business",
      header: "Business",
      sortValue: (e) => e.businessName,
      className: "min-w-[12rem]",
      cell: (e) => (
        <div className="min-w-0">
          <button type="button" onClick={() => setOpenId(e.id)} className="-my-1.5 block max-w-[15rem] truncate py-1.5 text-left font-medium hover:text-brand-burgundy">
            {e.businessName}
          </button>
          <p className="text-xs text-muted-foreground">{e.contactPerson}</p>
        </div>
      ),
    },
    { id: "city", header: "City", sortValue: (e) => e.city, cell: (e) => <span className="whitespace-nowrap">{e.city}</span> },
    { id: "products", header: "Interested in", className: "min-w-[11rem]", cell: (e) => <span className="text-muted-foreground">{e.requestedProducts.join(", ")}</span> },
    { id: "qty", header: "Qty", align: "right", sortValue: (e) => e.quantity, cell: (e) => <span className="tabular-nums">{e.quantity}</span> },
    { id: "date", header: "Received", sortValue: (e) => e.date, cell: (e) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(e.date)}</span> },
    { id: "status", header: "Status", sortValue: (e) => e.status, cell: (e) => <StatusBadge status={e.status} /> },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (e) => (
        <Button size="sm" variant="outline" className="h-9 bg-white" onClick={() => setOpenId(e.id)} aria-label={`Review enquiry from ${e.businessName}`}>
          Review
        </Button>
      ),
    },
  ];

  return (
    <>
      <StatusTabs tabs={tabs} value={tab} onChange={setTab} label="Enquiry status" />
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
        <SearchInput value={query} onChange={setQuery} placeholder="Search business, contact or city…" label="Search enquiries" className="sm:max-w-sm sm:flex-1" />
        <p className="text-xs text-muted-foreground sm:ml-auto" aria-live="polite">
          <span className="font-semibold tabular-nums text-foreground">{list.length}</span> enquiries
        </p>
      </div>
      <DataTable columns={columns} data={list} getRowId={(e) => e.id} caption="Wholesale enquiries" minWidth={900} defaultSort={{ id: "date", dir: "desc" }} empty={<EmptyState icon={Inbox} title="No enquiries" description="Nothing matches this status or search." />} />

      <Dialog open={Boolean(open)} onOpenChange={(v) => !v && setOpenId(null)}>
        <DialogContent className="max-h-[90dvh] max-w-[calc(100vw-2rem)] overflow-y-auto sm:max-w-lg">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle>{open.businessName}</DialogTitle>
                <DialogDescription>
                  {open.id} · received {formatDate(open.date)}
                </DialogDescription>
              </DialogHeader>
              <StatusBadge status={open.status} className="self-start" />
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-muted-foreground" /> {open.contactPerson} · {open.phone}</li>
                <li className="flex items-center gap-2.5 break-all"><Mail className="h-4 w-4 shrink-0 text-muted-foreground" /> {open.email}</li>
                <li className="flex items-center gap-2.5"><MapPin className="h-4 w-4 text-muted-foreground" /> {open.city}</li>
              </ul>
              <dl className="rounded-lg border border-border bg-muted/30 p-3 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Interested in</dt><dd className="text-right font-medium">{open.requestedProducts.join(", ")}</dd></div>
                <div className="mt-1.5 flex justify-between gap-3"><dt className="text-muted-foreground">Quantity</dt><dd className="font-medium tabular-nums">{open.quantity} pieces</dd></div>
              </dl>
              <p className="whitespace-pre-line rounded-lg bg-muted/40 p-3 text-sm leading-relaxed">{open.message}</p>
              <DialogFooter className="flex-wrap gap-2 sm:gap-2">
                {open.status === "new" && (
                  <Button variant="outline" className="h-10" onClick={() => setStatus(open, "contacted")}>
                    Mark contacted
                  </Button>
                )}
                {(open.status === "new" || open.status === "contacted") && (
                  <>
                    <Button variant="outline" className="h-10 border-danger/40 text-danger-fg hover:bg-danger/8" onClick={() => setStatus(open, "rejected")}>
                      Reject
                    </Button>
                    <Button className="h-10" onClick={() => setStatus(open, "approved")}>
                      Approve &amp; create account
                    </Button>
                  </>
                )}
                {(open.status === "approved" || open.status === "rejected") && (
                  <p className="text-xs text-muted-foreground">This enquiry is closed.</p>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
