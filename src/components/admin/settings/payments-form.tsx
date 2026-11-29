"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { adminField, Field, ToggleRow } from "@/components/admin/common/form-controls";
import type { PaymentSettings } from "@/types/admin/settings";
import { SaveBar, SettingsCard, SettingsFrame, SettingsSkeleton, useSettingsSection } from "./settings-shell";

const schema = z
  .object({
    upi: z.boolean(),
    card: z.boolean(),
    netbanking: z.boolean(),
    cod: z.boolean(),
    codMaxOrder: z.number({ error: "Enter an amount" }).min(0, "Can't be negative").max(500000, "That looks too high"),
  })
  .refine((v) => v.upi || v.card || v.netbanking || v.cod, { path: ["upi"], message: "Keep at least one payment method enabled" });

const METHODS = [
  { key: "upi", label: "UPI", description: "GPay, PhonePe, Paytm and other UPI apps." },
  { key: "card", label: "Credit / debit cards", description: "Visa, Mastercard and RuPay." },
  { key: "netbanking", label: "Net banking", description: "Major Indian banks." },
  { key: "cod", label: "Cash on delivery", description: "Customers pay the courier on delivery." },
] as const;

function Form({ initial, defaults, onSave }: { initial: PaymentSettings; defaults: PaymentSettings; onSave: (v: PaymentSettings) => void }) {
  const { register, handleSubmit, reset, setValue, control, formState } = useForm<PaymentSettings>({ resolver: zodResolver(schema), defaultValues: initial });
  const { errors, isDirty } = formState;
  const values = useWatch({ control });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => {
        onSave(v);
        reset(v);
      })}
    >
      <SettingsCard title="Payment methods" description="Turn methods on or off. No payment gateway is connected in this demo.">
        <div className="divide-y divide-border">
          {METHODS.map((m) => (
            <ToggleRow key={m.key} id={`p-${m.key}`} label={m.label} description={m.description} checked={Boolean(values[m.key])} onCheckedChange={(v) => setValue(m.key, v, { shouldDirty: true, shouldValidate: true })} />
          ))}
        </div>
        {errors.upi?.message && (
          <p role="alert" className="mt-2 text-xs text-danger-fg">
            {errors.upi.message}
          </p>
        )}
      </SettingsCard>

      {values.cod && (
        <SettingsCard title="Cash on delivery" description="Limit risk on high-value orders.">
          <Field label="Maximum COD order value (₹)" htmlFor="p-cod-max" error={errors.codMaxOrder?.message} hint="Orders above this must be prepaid" className="max-w-xs">
            <input id="p-cod-max" type="number" inputMode="numeric" min={0} {...register("codMaxOrder", { valueAsNumber: true })} aria-invalid={errors.codMaxOrder ? true : undefined} className={adminField} />
          </Field>
        </SettingsCard>
      )}

      <SaveBar dirty={isDirty} onReset={() => reset(defaults, { keepDefaultValues: true })} />
    </form>
  );
}

export function PaymentSettingsForm() {
  const { value, defaults, hydrated, save } = useSettingsSection("payments");
  return (
    <SettingsFrame title="Payment Settings" description="Enable or disable payment methods (demo toggles).">
      {hydrated ? <Form initial={value} defaults={defaults} onSave={(v) => save(v, "Payment settings")} /> : <SettingsSkeleton />}
    </SettingsFrame>
  );
}
