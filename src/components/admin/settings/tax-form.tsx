"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { adminField, Field, NativeSelect, ToggleRow } from "@/components/admin/common/form-controls";
import { INDIAN_STATES } from "@/data/states";
import type { TaxSettings } from "@/types/admin/settings";
import { SaveBar, SettingsCard, SettingsFrame, SettingsSkeleton, useSettingsSection } from "./settings-shell";

const schema = z.object({
  legalName: z.string().trim().min(3, "Enter the registered business name").max(100, "Keep it under 100 characters"),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/, "A GSTIN has 15 characters, e.g. 07ABCDE1234F1Z5"),
  state: z.string().min(1, "Choose the registered state"),
  invoicePrefix: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{2,12}$/, "Use 2–12 letters, numbers or hyphens"),
  defaultGstRate: z.number({ error: "Choose a rate" }).refine((v) => [0, 5, 12, 18].includes(v), "Choose 0, 5, 12 or 18%"),
  pricesIncludeGst: z.boolean(),
});

function Form({ initial, defaults, onSave }: { initial: TaxSettings; defaults: TaxSettings; onSave: (v: TaxSettings) => void }) {
  const { register, handleSubmit, reset, setValue, control, formState } = useForm<TaxSettings>({ resolver: zodResolver(schema), defaultValues: initial });
  const { errors, isDirty } = formState;
  const [prefix, includes] = useWatch({ control, name: ["invoicePrefix", "pricesIncludeGst"] });
  const i = (k: keyof TaxSettings) => (errors[k] ? true : undefined);

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => {
        onSave(v);
        reset(v);
      })}
    >
      <SettingsCard title="Business registration" description="Printed on invoices. The default GSTIN is a fictional placeholder.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Registered business name" htmlFor="t-name" required error={errors.legalName?.message} className="sm:col-span-2">
            <input id="t-name" {...register("legalName")} aria-invalid={i("legalName")} className={adminField} />
          </Field>
          <Field label="GSTIN" htmlFor="t-gstin" required error={errors.gstin?.message}>
            <input id="t-gstin" {...register("gstin", { onChange: (e) => setValue("gstin", e.target.value.toUpperCase()) })} autoComplete="off" maxLength={15} aria-invalid={i("gstin")} className={`${adminField} uppercase tracking-wide`} />
          </Field>
          <Field label="Registered state" htmlFor="t-state" required error={errors.state?.message} hint="Decides CGST + SGST vs IGST on invoices">
            <NativeSelect id="t-state" {...register("state")}>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard title="Tax and invoicing">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Default GST rate" htmlFor="t-rate" error={errors.defaultGstRate?.message} hint="Used for new products">
            <NativeSelect id="t-rate" {...register("defaultGstRate", { valueAsNumber: true })}>
              {[0, 5, 12, 18].map((r) => (
                <option key={r} value={r}>
                  {r}%
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label="Invoice number prefix" htmlFor="t-prefix" required error={errors.invoicePrefix?.message} hint={`Example: ${(prefix || "INV-").toUpperCase()}0001`}>
            <input id="t-prefix" {...register("invoicePrefix")} aria-invalid={i("invoicePrefix")} className={`${adminField} uppercase`} />
          </Field>
        </div>
        <div className="mt-2">
          <ToggleRow id="t-incl" label="Prices include GST" description="Product prices already contain GST; invoices show the tax inside the total." checked={includes} onCheckedChange={(v) => setValue("pricesIncludeGst", v, { shouldDirty: true })} />
        </div>
      </SettingsCard>

      <SaveBar dirty={isDirty} onReset={() => reset(defaults, { keepDefaultValues: true })} />
    </form>
  );
}

export function TaxSettingsForm() {
  const { value, defaults, hydrated, save } = useSettingsSection("tax");
  return (
    <SettingsFrame title="GST & Tax Settings" description="GSTIN, business details and invoice prefix. Preview only — not tax or accounting advice.">
      {hydrated ? <Form initial={value} defaults={defaults} onSave={(v) => save(v, "Tax settings")} /> : <SettingsSkeleton />}
    </SettingsFrame>
  );
}
