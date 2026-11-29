"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { adminField, adminTextarea, Field, NativeSelect } from "@/components/admin/common/form-controls";
import { SaveBar, SettingsCard, SettingsFrame, SettingsSkeleton, useSettingsSection } from "./settings-shell";
import type { GeneralSettings } from "@/types/admin/settings";

const schema = z.object({
  storeName: z.string().trim().min(2, "Enter at least 2 characters").max(60, "Keep it under 60 characters"),
  tagline: z.string().trim().max(120, "Keep it under 120 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{8,18}$/, "Enter a valid phone number"),
  whatsapp: z.string().trim().regex(/^\d{10,15}$/, "Digits only with country code, e.g. 919876543210"),
  address: z.string().trim().min(10, "Enter the full address").max(200, "Keep it under 200 characters"),
  timezone: z.string().min(1),
});

const TIMEZONES = [
  ["Asia/Kolkata", "India Standard Time (IST, UTC+5:30)"],
  ["Asia/Dubai", "Gulf Standard Time (UTC+4)"],
  ["Asia/Singapore", "Singapore Time (UTC+8)"],
  ["Europe/London", "UK (GMT/BST)"],
  ["America/New_York", "US Eastern"],
];

function Form({ initial, defaults, onSave }: { initial: GeneralSettings; defaults: GeneralSettings; onSave: (v: GeneralSettings) => void }) {
  const { register, handleSubmit, reset, formState } = useForm<GeneralSettings>({ resolver: zodResolver(schema), defaultValues: initial });
  const { errors, isDirty } = formState;
  const err = (k: keyof GeneralSettings) => (errors[k] ? true : undefined);

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => {
        onSave(v);
        reset(v);
      })}
    >
      <SettingsCard title="Store details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Store name" htmlFor="g-name" required error={errors.storeName?.message}>
            <input id="g-name" {...register("storeName")} aria-invalid={err("storeName")} className={adminField} />
          </Field>
          <Field label="Currency" htmlFor="g-cur" hint="Prices are in Indian rupees">
            <input id="g-cur" value="INR (₹)" readOnly disabled className={adminField} />
          </Field>
          <Field label="Tagline" htmlFor="g-tag" error={errors.tagline?.message} className="sm:col-span-2">
            <input id="g-tag" {...register("tagline")} aria-invalid={err("tagline")} className={adminField} />
          </Field>
          <Field label="Address" htmlFor="g-addr" required error={errors.address?.message} className="sm:col-span-2">
            <textarea id="g-addr" rows={2} {...register("address")} aria-invalid={err("address")} className={adminTextarea} />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard title="Contact">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Email" htmlFor="g-email" required error={errors.email?.message}>
            <input id="g-email" type="email" {...register("email")} aria-invalid={err("email")} className={adminField} />
          </Field>
          <Field label="Phone" htmlFor="g-phone" required error={errors.phone?.message}>
            <input id="g-phone" type="tel" {...register("phone")} aria-invalid={err("phone")} className={adminField} />
          </Field>
          <Field label="WhatsApp number" htmlFor="g-wa" required error={errors.whatsapp?.message}>
            <input id="g-wa" inputMode="numeric" {...register("whatsapp")} aria-invalid={err("whatsapp")} className={adminField} />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard title="Locale">
        <Field label="Timezone" htmlFor="g-tz" className="max-w-md">
          <NativeSelect id="g-tz" {...register("timezone")}>
            {TIMEZONES.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </SettingsCard>

      <SaveBar dirty={isDirty} onReset={() => reset(defaults, { keepDefaultValues: true })} />
    </form>
  );
}

export function GeneralSettingsForm() {
  const { value, defaults, hydrated, save } = useSettingsSection("general");
  return (
    <SettingsFrame title="General Settings" description="Store name, contact details, currency and timezone.">
      {hydrated ? <Form initial={value} defaults={defaults} onSave={(v) => save(v, "General settings")} /> : <SettingsSkeleton />}
    </SettingsFrame>
  );
}
