"use client";

import { BadgeCheck, Check, EyeOff, MessageSquareOff, Star, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { AdminCard } from "@/components/admin/common/admin-card";
import { ConfirmDialog } from "@/components/admin/common/confirm-dialog";
import { DataTable, type Column } from "@/components/admin/common/data-table";
import { EmptyState } from "@/components/admin/common/empty-state";
import { PageHeader } from "@/components/admin/common/page-header";
import { SearchInput } from "@/components/admin/common/search-input";
import { StatusBadge, statusLabel } from "@/components/admin/common/status-badge";
import { StatusTabs } from "@/components/admin/sales/status-tabs";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { reviewsDemo } from "@/data/admin/marketing";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { formatDate } from "@/lib/admin/format-date";
import type { AdminReview, ReviewStatus } from "@/types/admin/marketing";

type Tab = "all" | ReviewStatus;
const STATUSES: ReviewStatus[] = ["pending", "approved", "hidden"];

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`h-3.5 w-3.5 ${n <= rating ? "fill-warning text-warning" : "text-border"}`} />
      ))}
    </span>
  );
}

export function ReviewsView() {
  const reviews = useDemoCollection(reviewsDemo);
  const { toast } = useAdminToast();
  const [tab, setTab] = useState<Tab>("all");
  const [rating, setRating] = useState("all");
  const [query, setQuery] = useState("");
  const [toDelete, setToDelete] = useState<AdminReview | null>(null);

  const setStatus = (r: AdminReview, status: ReviewStatus) => {
    reviews.update(r.id, { status });
    toast({ title: `Review ${status === "approved" ? "approved" : status === "hidden" ? "hidden" : "moved to pending"} (demo)`, description: `${r.author} on ${r.productName}`, tone: status === "approved" ? "success" : "info" });
  };

  const tabs = [{ key: "all" as Tab, label: "All", count: reviews.items.length }, ...STATUSES.map((s) => ({ key: s as Tab, label: statusLabel(s), count: reviews.items.filter((r) => r.status === s).length }))];

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reviews.items.filter((r) => (tab === "all" || r.status === tab) && (rating === "all" || r.rating === Number(rating)) && (!q || `${r.author} ${r.productName} ${r.title} ${r.body}`.toLowerCase().includes(q)));
  }, [reviews.items, tab, rating, query]);

  const approved = reviews.items.filter((r) => r.status === "approved");
  const avg = approved.length ? approved.reduce((s, r) => s + r.rating, 0) / approved.length : 0;

  const columns: Column<AdminReview>[] = [
    {
      id: "review",
      header: "Review",
      className: "min-w-[20rem]",
      sortValue: (r) => r.title,
      cell: (r) => (
        <div className="min-w-0 max-w-[26rem]">
          <div className="flex flex-wrap items-center gap-2">
            <Stars rating={r.rating} />
            <span className="text-sm font-medium">{r.title}</span>
          </div>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{r.body}</p>
        </div>
      ),
    },
    { id: "product", header: "Product", sortValue: (r) => r.productName, className: "min-w-[10rem]", cell: (r) => <span className="line-clamp-2 max-w-[13rem]">{r.productName}</span> },
    {
      id: "author",
      header: "Customer",
      sortValue: (r) => r.author,
      cell: (r) => (
        <div className="whitespace-nowrap">
          {r.author}
          {r.verified && (
            <span className="mt-0.5 flex items-center gap-1 text-xs text-success-fg">
              <BadgeCheck className="h-3.5 w-3.5" /> Verified buyer
            </span>
          )}
        </div>
      ),
    },
    { id: "rating", header: "Rating", align: "right", sortValue: (r) => r.rating, cell: (r) => <span className="tabular-nums">{r.rating}.0</span> },
    { id: "date", header: "Date", sortValue: (r) => r.date, cell: (r) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(r.date)}</span> },
    { id: "status", header: "Status", sortValue: (r) => r.status, cell: (r) => <StatusBadge status={r.status} /> },
    {
      id: "actions",
      header: "Actions",
      srOnlyHeader: true,
      align: "right",
      cell: (r) => (
        <div className="flex justify-end gap-1">
          {r.status !== "approved" && (
            <Button size="sm" className="h-9" onClick={() => setStatus(r, "approved")} aria-label={`Approve review by ${r.author}`}>
              <Check /> Approve
            </Button>
          )}
          {r.status !== "hidden" && (
            <Button size="sm" variant="outline" className="h-9 bg-white" onClick={() => setStatus(r, "hidden")} aria-label={`Hide review by ${r.author}`}>
              <EyeOff /> Hide
            </Button>
          )}
          <Button variant="ghost" size="icon" className="h-9 w-9 text-danger-fg hover:bg-danger/10 hover:text-danger-fg" aria-label={`Delete review by ${r.author}`} onClick={() => setToDelete(r)}>
            <Trash2 />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Customer Reviews" description="Approve, hide or delete reviews before they appear on product pages. Demo data only." />

      <section aria-label="Review summary" className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Average rating", value: avg ? `${avg.toFixed(1)} / 5` : "—" },
          { label: "Awaiting moderation", value: String(reviews.items.filter((r) => r.status === "pending").length) },
          { label: "Published", value: String(approved.length) },
        ].map((t) => (
          <div key={t.label} className="rounded-xl border border-border bg-card p-4 shadow-card sm:p-5">
            <p className="text-[13px] font-medium text-muted-foreground">{t.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{t.value}</p>
          </div>
        ))}
      </section>

      <AdminCard flush>
        <StatusTabs tabs={tabs} value={tab} onChange={setTab} label="Review status" />
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:p-5">
          <SearchInput value={query} onChange={setQuery} placeholder="Search reviews, customers or products…" label="Search reviews" className="sm:max-w-sm sm:flex-1" />
          <Select value={rating} onValueChange={setRating}>
            <SelectTrigger aria-label="Rating" className="h-10 w-full bg-white sm:w-auto sm:min-w-[9rem]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All ratings</SelectItem>
              {[5, 4, 3, 2, 1].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n} star{n === 1 ? "" : "s"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground sm:ml-auto" aria-live="polite">
            <span className="font-semibold tabular-nums text-foreground">{list.length}</span> reviews
          </p>
        </div>
        <DataTable columns={columns} data={list} getRowId={(r) => r.id} caption="Customer reviews" minWidth={1100} defaultSort={{ id: "date", dir: "desc" }} empty={<EmptyState icon={MessageSquareOff} title="No reviews" description="Nothing matches this status, rating or search." />} />
      </AdminCard>

      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(v) => !v && setToDelete(null)}
        tone="danger"
        title="Delete this review?"
        description={toDelete ? `“${toDelete.title}” by ${toDelete.author} will be removed from the demo data in your browser.` : undefined}
        confirmLabel="Delete review"
        onConfirm={() => {
          if (toDelete) {
            reviews.remove(toDelete.id);
            toast({ title: "Review deleted (demo)", tone: "info" });
          }
          setToDelete(null);
        }}
      />
    </>
  );
}
