import { StatusBadge } from "@/components/admin/common/status-badge";
import { cn } from "@/lib/utils";
import { stockState, type AdminProduct } from "@/types/admin/product";

/** Colour-coded stock indicator: a status badge plus a small level bar. */
export function StockStatus({ product, showBar = true }: { product: Pick<AdminProduct, "stock" | "lowStockThreshold">; showBar?: boolean }) {
  const state = stockState(product);
  const pct = Math.min(100, (product.stock / Math.max(1, product.lowStockThreshold * 3)) * 100);
  return (
    <div className="flex min-w-[7.5rem] flex-col items-start gap-1.5">
      <StatusBadge status={state} />
      {showBar && (
        <span className="h-1.5 w-24 overflow-hidden rounded-full bg-muted" aria-hidden>
          <span
            className={cn("block h-full rounded-full", state === "in-stock" ? "bg-success" : state === "low-stock" ? "bg-warning" : "bg-danger")}
            style={{ width: `${state === "out-of-stock" ? 4 : Math.max(pct, 8)}%` }}
          />
        </span>
      )}
    </div>
  );
}
