"use client";

import { Plus, X } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { adminField, Field } from "@/components/admin/common/form-controls";
import { Button } from "@/components/ui/button";
import type { ProductFormValues } from "@/lib/admin/schemas";

/** Optional variants (colour, size...). When any exist, the product's stock is the sum of their stock. */
export function ProductVariants({ baseSku }: { baseSku: string }) {
  const { control, register, watch, formState } = useFormContext<ProductFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "variants" });
  const rows = watch("variants");
  const total = (rows ?? []).reduce((s, v) => s + (Number.isFinite(v.stock) ? v.stock : 0), 0);

  return (
    <div>
      {fields.length === 0 ? (
        <p className="rounded-lg border border-dashed border-input px-4 py-5 text-center text-sm text-muted-foreground">
          No variants. This product is sold as a single item. Add variants for sizes or colourways with their own stock.
        </p>
      ) : (
        <ul className="space-y-3">
          {fields.map((f, i) => {
            const err = formState.errors.variants?.[i];
            return (
              <li key={f.id} className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_7rem_auto] sm:items-end">
                <Field label="Variant" htmlFor={`v-label-${i}`} error={err?.label?.message} className="col-span-2 sm:col-span-1">
                  <input id={`v-label-${i}`} {...register(`variants.${i}.label`)} aria-invalid={err?.label ? true : undefined} className={adminField} placeholder="e.g. Size M" />
                </Field>
                <Field label="SKU" htmlFor={`v-sku-${i}`} error={err?.sku?.message}>
                  <input id={`v-sku-${i}`} {...register(`variants.${i}.sku`)} aria-invalid={err?.sku ? true : undefined} className={adminField} />
                </Field>
                <Field label="Stock" htmlFor={`v-stock-${i}`} error={err?.stock?.message}>
                  <input id={`v-stock-${i}`} type="number" inputMode="numeric" min={0} {...register(`variants.${i}.stock`, { valueAsNumber: true })} aria-invalid={err?.stock ? true : undefined} className={adminField} />
                </Field>
                <button
                  type="button"
                  onClick={() => remove(i)}
                  aria-label={`Remove variant ${i + 1}`}
                  className="flex h-10 w-10 items-center justify-center self-end rounded-lg border border-input text-muted-foreground transition-colors hover:border-danger hover:text-danger-fg max-sm:justify-self-end"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          className="h-10"
          onClick={() => append({ id: `var-${fields.length + 1}-${Date.now().toString(36)}`, label: "", sku: `${baseSku || "SKU"}-${fields.length + 1}`, stock: 0 })}
        >
          <Plus /> Add variant
        </Button>
        {fields.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Total stock across variants: <strong className="tabular-nums text-foreground">{total}</strong>
          </p>
        )}
      </div>
    </div>
  );
}
