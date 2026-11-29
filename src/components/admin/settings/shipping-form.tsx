"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { adminField, adminTextarea, Field, ToggleRow } from "@/components/admin/common/form-controls";
import { formatCurrency } from "@/lib/admin/format-currency";
import type { ShippingSettings } from "@/types/admin/settings";
import { SaveBar, SettingsCard, SettingsFrame, SettingsSkeleton, useSettingsSection } from "./settings-shell";

const money = (label: string) => z.number({ error: `Enter ${label}` }).min(0, "Can't be negative").max(100000, "That looks too high");

const schema = z
  .object({
    flatFee: money("the shipping charge"),
    freeThreshold: money("the free-shipping threshold"),
    minDays: z.number({ error: "Enter days" }).int("Whole days only").min(1, "At least 1 day").max(30),
    maxDays: z.number({ error: "Enter days" }).int("Whole days only").min(1).max(30, "At most 30 days"),
    restrictedPins: z.string().refine((v) => v.trim() === "" || v.trim().split(/[\s,]+/).every((p) => /^\d{6}$/.test(p)), "Use 6-digit PIN codes separated by commas"),
    expressEnabled: z.boolean(),
    expressFee: money("the express charge"),
  })
  .refine((v) => v.maxDays >= v.minDays, { path: ["maxDays"], message: "Must be at least the minimum days" });

function Form({ initial, defaults, onSave }: { initial: ShippingSettings; defaults: ShippingSettings; onSave: (v: ShippingSettings) => void }) {
  const { register, handleSubmit, reset, setValue, control, formState } = useForm<ShippingSettings>({ resolver: zodResolver(schema), defaultValues: initial });
  const { errors, isDirty } = formState;
  const [express, fee, threshold, min, max] = useWatch({ control, name: ["expressEnabled", "flatFee", "freeThreshold", "minDays", "maxDays"] });
  const i = (k: keyof ShippingSettings) => (errors[k] ? true : undefined);

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => {
        onSave(v);
        reset(v);
      })}
    >
      <SettingsCard title="Charges" description="Applied at checkout in a real store. Here it is a preview only.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Standard shipping charge (₹)" htmlFor="s-fee" required error={errors.flatFee?.message}>
            <input id="s-fee" type="number" inputMode="numeric" min={0} {...register("flatFee", { valueAsNumber: true })} aria-invalid={i("flatFee")} className={adminField} />
          </Field>
          <Field label="Free shipping above (₹)" htmlFor="s-free" required error={errors.freeThreshold?.message} hint="Set 0 to always charge shipping">
            <input id="s-free" type="number" inputMode="numeric" min={0} {...register("freeThreshold", { valueAsNumber: true })} aria-invalid={i("freeThreshold")} className={adminField} />
          </Field>
        </div>
        <p className="mt-4 rounded-lg bg-muted/50 px-3 py-2.5 text-sm text-muted-foreground">
          Orders of {formatCurrency(Number.isFinite(threshold) ? threshold : 0)} or more ship free; smaller orders pay {formatCurrency(Number.isFinite(fee) ? fee : 0)}.
        </p>
        <div className="mt-2 divide-y divide-border">
          <ToggleRow id="s-express" label="Offer express delivery" description="Faster delivery for an extra charge." checked={express} onCheckedChange={(v) => setValue("expressEnabled", v, { shouldDirty: true })} />
        </div>
        {express && (
          <Field label="Express charge (₹)" htmlFor="s-exp" required error={errors.expressFee?.message} className="mt-2 max-w-xs">
            <input id="s-exp" type="number" inputMode="numeric" min={0} {...register("expressFee", { valueAsNumber: true })} aria-invalid={i("expressFee")} className={adminField} />
          </Field>
        )}
      </SettingsCard>

      <SettingsCard title="Delivery estimate" description="Shown on product pages as “Delivers in X–Y days”.">
        <div className="grid max-w-md gap-4 sm:grid-cols-2">
          <Field label="Minimum days" htmlFor="s-min" required error={errors.minDays?.message}>
            <input id="s-min" type="number" inputMode="numeric" min={1} {...register("minDays", { valueAsNumber: true })} aria-invalid={i("minDays")} className={adminField} />
          </Field>
          <Field label="Maximum days" htmlFor="s-max" required error={errors.maxDays?.message}>
            <input id="s-max" type="number" inputMode="numeric" min={1} {...register("maxDays", { valueAsNumber: true })} aria-invalid={i("maxDays")} className={adminField} />
          </Field>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Customers would see: Delivers in {Number.isFinite(min) ? min : "—"}–{Number.isFinite(max) ? max : "—"} days.
        </p>
      </SettingsCard>

      <SettingsCard title="Serviceable PIN codes" description="Leave empty to deliver to every PIN code in India.">
        <Field label="Blocked PIN codes" htmlFor="s-pins" error={errors.restrictedPins?.message} hint="Separate with commas or spaces, e.g. 110001, 400001">
          <textarea id="s-pins" rows={3} {...register("restrictedPins")} aria-invalid={i("restrictedPins")} className={adminTextarea} />
        </Field>
      </SettingsCard>

      <SaveBar dirty={isDirty} onReset={() => reset(defaults, { keepDefaultValues: true })} />
    </form>
  );
}

export function ShippingSettingsForm() {
  const { value, defaults, hydrated, save } = useSettingsSection("shipping");
  return (
    <SettingsFrame title="Shipping Settings" description="Shipping charges, free-shipping threshold and delivery estimates.">
      {hydrated ? <Form initial={value} defaults={defaults} onSave={(v) => save(v, "Shipping settings")} /> : <SettingsSkeleton />}
    </SettingsFrame>
  );
}
