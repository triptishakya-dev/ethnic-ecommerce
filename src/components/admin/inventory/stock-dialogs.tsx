"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { adminField, Field, NativeSelect } from "@/components/admin/common/form-controls";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { stockAdjustSchema, stockUpdateSchema, type StockAdjustValues, type StockUpdateValues } from "@/lib/admin/schemas";
import { cn } from "@/lib/utils";
import { STOCK_REASON_LABEL, type StockReason } from "@/types/admin/inventory";
import type { AdminProduct } from "@/types/admin/product";

interface DialogProps {
  product: AdminProduct | null;
  onClose: () => void;
  onApply: (product: AdminProduct, newQty: number, reason: StockReason, note?: string) => void;
}

/** Set the exact quantity on hand. */
export function UpdateStockDialog({ product, onClose, onApply }: DialogProps) {
  return (
    <Dialog open={Boolean(product)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md">{product && <UpdateForm key={product.id} product={product} onClose={onClose} onApply={onApply} />}</DialogContent>
    </Dialog>
  );
}

function UpdateForm({ product, onClose, onApply }: { product: AdminProduct } & Omit<DialogProps, "product">) {
  const { register, handleSubmit, formState } = useForm<StockUpdateValues>({
    resolver: zodResolver(stockUpdateSchema),
    defaultValues: { quantity: product.stock, note: "" },
  });
  const { errors } = formState;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => {
        onApply(product, v.quantity, "correction", v.note || "Quantity updated");
        onClose();
      })}
    >
      <DialogHeader>
        <DialogTitle>Update stock quantity</DialogTitle>
        <DialogDescription>
          {product.name} · currently <strong className="text-foreground">{product.stock}</strong> in stock.
        </DialogDescription>
      </DialogHeader>
      <div className="mt-4 space-y-4">
        <Field label="New quantity" htmlFor="stock-qty" required error={errors.quantity?.message}>
          <input id="stock-qty" type="number" inputMode="numeric" min={0} autoFocus {...register("quantity", { valueAsNumber: true })} aria-invalid={errors.quantity ? true : undefined} className={adminField} />
        </Field>
        <Field label="Note (optional)" htmlFor="stock-note" error={errors.note?.message}>
          <input id="stock-note" {...register("note")} className={adminField} placeholder="e.g. Physical stock count" />
        </Field>
      </div>
      <DialogFooter className="mt-6 gap-2 sm:gap-2">
        <Button type="button" variant="outline" className="h-10" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" className="h-10">
          Update stock
        </Button>
      </DialogFooter>
    </form>
  );
}

/** Add or remove units with a reason. */
export function AdjustStockDialog({ product, onClose, onApply }: DialogProps) {
  return (
    <Dialog open={Boolean(product)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-md">{product && <AdjustForm key={product.id} product={product} onClose={onClose} onApply={onApply} />}</DialogContent>
    </Dialog>
  );
}

function AdjustForm({ product, onClose, onApply }: { product: AdminProduct } & Omit<DialogProps, "product">) {
  const { register, handleSubmit, setValue, setError, control, formState } = useForm<StockAdjustValues>({
    resolver: zodResolver(stockAdjustSchema),
    defaultValues: { direction: "add", amount: 1, reason: "restock", note: "" },
  });
  const { errors } = formState;
  const [direction, amount] = useWatch({ control, name: ["direction", "amount"] });
  const delta = (direction === "add" ? 1 : -1) * (Number.isFinite(amount) ? amount : 0);
  const result = product.stock + delta;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => {
        const d = (v.direction === "add" ? 1 : -1) * v.amount;
        if (product.stock + d < 0) return setError("amount", { message: `Only ${product.stock} in stock — can't remove ${v.amount}` });
        onApply(product, product.stock + d, v.reason, v.note || undefined);
        onClose();
      })}
    >
      <DialogHeader>
        <DialogTitle>Adjust stock</DialogTitle>
        <DialogDescription>{product.name}</DialogDescription>
      </DialogHeader>

      <div className="mt-4 space-y-4">
        <div role="group" aria-label="Direction" className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-muted/50 p-1">
          {(["add", "remove"] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={direction === d}
              onClick={() => {
                setValue("direction", d);
                setValue("reason", d === "add" ? "restock" : "damaged");
              }}
              className={cn("h-9 rounded-md text-sm font-medium transition-colors", direction === d ? "bg-white shadow-sm" : "text-muted-foreground hover:text-foreground", direction === d && (d === "add" ? "text-success-fg" : "text-danger-fg"))}
            >
              {d === "add" ? "Add stock" : "Remove stock"}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Amount" htmlFor="adj-amount" required error={errors.amount?.message}>
            <input id="adj-amount" type="number" inputMode="numeric" min={1} {...register("amount", { valueAsNumber: true })} aria-invalid={errors.amount ? true : undefined} className={adminField} />
          </Field>
          <Field label="Reason" htmlFor="adj-reason">
            <NativeSelect id="adj-reason" {...register("reason")}>
              {(Object.keys(STOCK_REASON_LABEL) as StockReason[])
                .filter((r) => r !== "initial")
                .map((r) => (
                  <option key={r} value={r}>
                    {STOCK_REASON_LABEL[r]}
                  </option>
                ))}
            </NativeSelect>
          </Field>
        </div>
        <Field label="Note (optional)" htmlFor="adj-note" error={errors.note?.message}>
          <input id="adj-note" {...register("note")} className={adminField} placeholder="e.g. Supplier invoice #2041" />
        </Field>
        <p className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2.5 text-sm">
          <span className="text-muted-foreground">New stock level</span>
          <span className={cn("font-semibold tabular-nums", result < 0 && "text-danger-fg")}>
            {product.stock} {delta >= 0 ? "+" : "−"} {Math.abs(delta)} = {result}
          </span>
        </p>
      </div>

      <DialogFooter className="mt-6 gap-2 sm:gap-2">
        <Button type="button" variant="outline" className="h-10" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" className="h-10">
          Apply adjustment
        </Button>
      </DialogFooter>
    </form>
  );
}
