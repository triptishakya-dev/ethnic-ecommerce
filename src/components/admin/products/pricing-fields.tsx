"use client";

import { useFormContext } from "react-hook-form";
import { adminField, Field, NativeSelect } from "@/components/admin/common/form-controls";
import { discountPercent } from "@/types/admin/product";
import { formatCurrency } from "@/lib/admin/format-currency";
import type { ProductFormValues } from "@/lib/admin/schemas";

const GST_RATES = [0, 5, 12, 18];

/** MRP, retail selling price (with a linked discount %), wholesale price and minimum quantity. */
export function PricingFields() {
  const { register, watch, setValue, formState } = useFormContext<ProductFormValues>();
  const { errors } = formState;
  const mrp = watch("mrp");
  const price = watch("price");
  const wholesale = watch("wholesalePrice");

  const validPrices = Number.isFinite(mrp) && Number.isFinite(price) && mrp > 0 && price > 0;
  const discount = validPrices ? discountPercent(mrp, price) : 0;
  const wholesaleOff = Number.isFinite(wholesale) && Number.isFinite(price) && price > 0 && wholesale > 0 ? Math.round(((price - wholesale) / price) * 100) : null;

  const rupee = <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Marked price (MRP)" htmlFor="mrp" required error={errors.mrp?.message}>
          <div className="relative">
            {rupee}
            <input id="mrp" type="number" inputMode="numeric" min={0} step={1} {...register("mrp", { valueAsNumber: true })} aria-invalid={errors.mrp ? true : undefined} className={`${adminField} pl-7`} />
          </div>
        </Field>
        <Field label="Selling price (retail)" htmlFor="price" required error={errors.price?.message}>
          <div className="relative">
            {rupee}
            <input id="price" type="number" inputMode="numeric" min={0} step={1} {...register("price", { valueAsNumber: true })} aria-invalid={errors.price ? true : undefined} className={`${adminField} pl-7`} />
          </div>
        </Field>
        <Field label="Discount" htmlFor="discount" hint="Edit to recalculate the selling price">
          <div className="relative">
            <input
              id="discount"
              type="number"
              inputMode="numeric"
              min={0}
              max={95}
              value={validPrices ? discount : ""}
              onChange={(e) => {
                const d = Number(e.target.value);
                if (Number.isFinite(mrp) && mrp > 0 && d >= 0 && d <= 95) setValue("price", Math.round(mrp * (1 - d / 100)), { shouldValidate: true, shouldDirty: true });
              }}
              className={`${adminField} pr-8`}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
          </div>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Wholesale price" htmlFor="wholesalePrice" required error={errors.wholesalePrice?.message} hint={wholesaleOff !== null ? `${wholesaleOff}% below retail` : undefined}>
          <div className="relative">
            {rupee}
            <input id="wholesalePrice" type="number" inputMode="numeric" min={0} step={1} {...register("wholesalePrice", { valueAsNumber: true })} aria-invalid={errors.wholesalePrice ? true : undefined} className={`${adminField} pl-7`} />
          </div>
        </Field>
        <Field label="Wholesale minimum quantity" htmlFor="wholesaleMinQty" required error={errors.wholesaleMinQty?.message}>
          <input id="wholesaleMinQty" type="number" inputMode="numeric" min={1} step={1} {...register("wholesaleMinQty", { valueAsNumber: true })} aria-invalid={errors.wholesaleMinQty ? true : undefined} className={adminField} />
        </Field>
        <Field label="GST rate" htmlFor="gstRate" error={errors.gstRate?.message} hint="Prices are tax-inclusive">
          <NativeSelect id="gstRate" {...register("gstRate", { valueAsNumber: true })}>
            {GST_RATES.map((r) => (
              <option key={r} value={r}>
                {r}%
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>

      {validPrices && (
        <dl className="grid gap-px overflow-hidden rounded-lg border border-border bg-border text-sm sm:grid-cols-3">
          <div className="bg-muted/40 px-4 py-3">
            <dt className="text-xs text-muted-foreground">Retail customers pay</dt>
            <dd className="mt-0.5 font-semibold tabular-nums">{formatCurrency(price)}</dd>
          </div>
          <div className="bg-muted/40 px-4 py-3">
            <dt className="text-xs text-muted-foreground">Customer saves</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-success-fg">{formatCurrency(Math.max(0, mrp - price))} ({discount}%)</dd>
          </div>
          <div className="bg-muted/40 px-4 py-3">
            <dt className="text-xs text-muted-foreground">Wholesale buyers pay</dt>
            <dd className="mt-0.5 font-semibold tabular-nums">{Number.isFinite(wholesale) && wholesale > 0 ? formatCurrency(wholesale) : "—"}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}
