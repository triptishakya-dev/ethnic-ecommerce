"use client";

import { Plus, Ruler, X } from "lucide-react";
import { useFormContext, useFieldArray } from "react-hook-form";
import { adminField, Field, NativeSelect } from "@/components/admin/common/form-controls";
import { Button } from "@/components/ui/button";
import { presetFor } from "@/lib/admin/measurements";
import type { ProductFormValues } from "@/lib/admin/schemas";

/**
 * Measurement fields that follow the selected category. Every row can be edited or removed and custom
 * rows can be added, so different products can carry different measurements.
 */
export function MeasurementFields({ category }: { category: string }) {
  const { control, register, watch, formState } = useFormContext<ProductFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "measurements" });
  const presets = presetFor(category);
  const labels = watch("measurements");

  const hintFor = (label: string) => presets.find((p) => p.label.toLowerCase() === label.toLowerCase());

  return (
    <div>
      <p className="mb-4 flex items-start gap-2 text-xs text-muted-foreground">
        <Ruler className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Suggested for <strong className="font-medium capitalize text-foreground">{category || "this category"}</strong>. Edit any field, remove what doesn&apos;t apply, or add your own.
        </span>
      </p>

      {fields.length === 0 && <p className="rounded-lg border border-dashed border-input px-4 py-6 text-center text-sm text-muted-foreground">No measurements yet. Add a field below.</p>}

      <ul className="space-y-3">
        {fields.map((f, i) => {
          const label = labels?.[i]?.label ?? f.label;
          const hint = hintFor(label);
          const err = formState.errors.measurements?.[i];
          return (
            <li key={f.id} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] sm:items-end">
              <Field label={i === 0 ? "Measurement" : "Measurement"} htmlFor={`m-label-${i}`} error={err?.label?.message} className="col-span-1">
                <input id={`m-label-${i}`} {...register(`measurements.${i}.label`)} aria-invalid={err?.label ? true : undefined} className={adminField} placeholder="e.g. Saree length" />
              </Field>
              <Field label="Value" htmlFor={`m-value-${i}`} className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto">
                {hint?.options ? (
                  <NativeSelect id={`m-value-${i}`} {...register(`measurements.${i}.value`)}>
                    <option value="">Select</option>
                    {hint.options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </NativeSelect>
                ) : (
                  <input id={`m-value-${i}`} {...register(`measurements.${i}.value`)} className={adminField} placeholder={hint?.placeholder ?? "Value"} />
                )}
              </Field>
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={`Remove ${label || "measurement"}`}
                className="mb-0 flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-lg border border-input text-muted-foreground transition-colors hover:border-danger hover:text-danger-fg"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          );
        })}
      </ul>

      <Button type="button" variant="outline" className="mt-4 h-10" onClick={() => append({ label: "", value: "" })}>
        <Plus /> Add custom measurement
      </Button>
    </div>
  );
}
