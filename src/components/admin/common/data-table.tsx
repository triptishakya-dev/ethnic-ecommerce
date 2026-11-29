"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { EmptyState } from "./empty-state";

export interface Column<T> {
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  /** Provide to make the column sortable. */
  sortValue?: (row: T) => string | number | null | undefined;
  align?: "left" | "right" | "center";
  className?: string;
  /** Visually hidden header text (e.g. the actions column). */
  srOnlyHeader?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  getRowId: (row: T) => string;
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  defaultSort?: { id: string; dir: "asc" | "desc" };
  /** Shown when `data` is empty (e.g. no filter matches). */
  empty?: ReactNode;
  caption: string;
  /** Minimum table width before it scrolls horizontally. */
  minWidth?: number;
  onRowClick?: (row: T) => void;
  className?: string;
}

function compare(a: string | number | null | undefined, b: string | number | null | undefined) {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "en", { numeric: true, sensitivity: "base" });
}

function pageList(page: number, count: number): (number | "…")[] {
  if (count <= 5) return Array.from({ length: count }, (_, i) => i + 1);
  const pages = new Set([1, count, page, page - 1, page + 1].filter((p) => p >= 1 && p <= count));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export function DataTable<T>({
  columns,
  data,
  getRowId,
  defaultPageSize = 10,
  pageSizeOptions = [10, 20, 50],
  defaultSort,
  empty,
  caption,
  minWidth = 760,
  onRowClick,
  className,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<{ id: string; dir: "asc" | "desc" } | null>(defaultSort ?? null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const sorted = useMemo(() => {
    if (!sort) return data;
    const col = columns.find((c) => c.id === sort.id);
    if (!col?.sortValue) return data;
    const get = col.sortValue;
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...data].sort((a, b) => factor * compare(get(a), get(b)));
  }, [data, sort, columns]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * pageSize;
  const rows = sorted.slice(start, start + pageSize);

  const toggleSort = (id: string) =>
    setSort((s) => (s?.id === id ? (s.dir === "asc" ? { id, dir: "desc" } : null) : { id, dir: "asc" }));

  const align = (a?: Column<T>["align"]) => (a === "right" ? "text-right" : a === "center" ? "text-center" : "text-left");

  return (
    <div className={cn("min-w-0", className)}>
      <Table className="text-sm" style={{ minWidth }}>
        <caption className="sr-only">{caption}</caption>
        <TableHeader>
          <TableRow className="border-border bg-muted/40 hover:bg-muted/40">
            {columns.map((col) => {
              const sortable = Boolean(col.sortValue);
              const active = sort?.id === col.id;
              return (
                <TableHead
                  key={col.id}
                  scope="col"
                  aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : sortable ? "none" : undefined}
                  className={cn("h-11 whitespace-nowrap px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground", align(col.align), col.className)}
                >
                  {col.srOnlyHeader ? (
                    <span className="sr-only">{col.header}</span>
                  ) : sortable ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.id)}
                      className={cn("-my-3 inline-flex items-center gap-1.5 rounded py-3 transition-colors hover:text-foreground", col.align === "right" && "flex-row-reverse")}
                    >
                      {col.header}
                      {active ? (
                        sort!.dir === "asc" ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowUpDown className="h-3.5 w-3.5 opacity-50" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={getRowId(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn("border-border", onRowClick && "cursor-pointer")}
            >
              {columns.map((col) => (
                <TableCell key={col.id} className={cn("px-4 py-3 align-middle", align(col.align), col.className)}>
                  {col.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {sorted.length === 0 && (empty ?? <EmptyState icon={SearchX} title="Nothing to show" description="Try changing your search or filters." />)}

      {sorted.length > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 sm:flex-row">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="tabular-nums" aria-live="polite">
              Showing <span className="font-medium text-foreground">{start + 1}–{Math.min(start + pageSize, sorted.length)}</span> of{" "}
              <span className="font-medium text-foreground">{sorted.length}</span>
            </span>
            <label className="flex items-center gap-2">
              <span className="hidden sm:inline">Rows</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                aria-label="Rows per page"
                className="h-9 rounded-md border border-input bg-white px-2 text-xs outline-none focus:border-brand-rose"
              >
                {pageSizeOptions.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {pageCount > 1 && (
            <nav aria-label="Pagination" className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage(current - 1)}
                disabled={current === 1}
                aria-label="Previous page"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-input bg-white text-foreground/80 hover:bg-muted disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {pageList(current, pageCount).map((p, i) =>
                p === "…" ? (
                  <span key={`gap-${i}`} className="px-1 text-xs text-muted-foreground">
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    aria-label={`Page ${p}`}
                    aria-current={p === current ? "page" : undefined}
                    className={cn(
                      "h-9 min-w-9 rounded-md border px-2 text-xs font-medium tabular-nums",
                      p === current ? "border-brand-burgundy bg-brand-burgundy text-white" : "border-input bg-white text-foreground/80 hover:bg-muted",
                    )}
                  >
                    {p}
                  </button>
                ),
              )}
              <button
                type="button"
                onClick={() => setPage(current + 1)}
                disabled={current === pageCount}
                aria-label="Next page"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-input bg-white text-foreground/80 hover:bg-muted disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
