"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Field, NativeSelect, ToggleRow } from "@/components/admin/common/form-controls";
import type { LanguageCode, LanguageSettings } from "@/types/admin/settings";
import { SaveBar, SettingsCard, SettingsFrame, SettingsSkeleton, useSettingsSection } from "./settings-shell";

const schema = z
  .object({
    enabled: z.object({ en: z.boolean(), hi: z.boolean(), te: z.boolean() }),
    defaultLanguage: z.enum(["en", "hi", "te"]),
  })
  .superRefine((v, ctx) => {
    if (!Object.values(v.enabled).some(Boolean)) ctx.addIssue({ code: "custom", path: ["enabled"], message: "Keep at least one language enabled" });
    else if (!v.enabled[v.defaultLanguage]) ctx.addIssue({ code: "custom", path: ["defaultLanguage"], message: "The default language must be enabled" });
  });

const LANGS: { code: LanguageCode; name: string; native: string; ready: boolean }[] = [
  { code: "en", name: "English", native: "English", ready: true },
  { code: "hi", name: "Hindi", native: "हिन्दी", ready: true },
  { code: "te", name: "Telugu", native: "తెలుగు", ready: false },
];

function Form({ initial, defaults, onSave }: { initial: LanguageSettings; defaults: LanguageSettings; onSave: (v: LanguageSettings) => void }) {
  const { register, handleSubmit, reset, setValue, control, formState } = useForm<LanguageSettings>({ resolver: zodResolver(schema), defaultValues: initial });
  const { errors, isDirty } = formState;
  const enabled = useWatch({ control, name: "enabled" });
  const enabledError = (errors.enabled as { message?: string } | undefined)?.message;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => {
        onSave(v);
        reset(v);
      })}
    >
      <SettingsCard title="Supported languages" description="Languages customers can switch between in the storefront header.">
        <div className="divide-y divide-border">
          {LANGS.map((l) => (
            <ToggleRow
              key={l.code}
              id={`l-${l.code}`}
              label={`${l.name} · ${l.native}`}
              description={l.ready ? "Storefront text is translated." : "Not available yet — the storefront has no Telugu translations, so enabling it would show English."}
              checked={enabled[l.code]}
              disabled={!l.ready}
              onCheckedChange={(v) => setValue(`enabled.${l.code}`, v, { shouldDirty: true, shouldValidate: true })}
            />
          ))}
        </div>
        {enabledError && (
          <p role="alert" className="mt-2 text-xs text-danger-fg">
            {enabledError}
          </p>
        )}
      </SettingsCard>

      <SettingsCard title="Default language">
        <Field label="Shown to new visitors" htmlFor="l-default" error={errors.defaultLanguage?.message} className="max-w-xs">
          <NativeSelect id="l-default" {...register("defaultLanguage")}>
            {LANGS.filter((l) => l.ready).map((l) => (
              <option key={l.code} value={l.code} disabled={!enabled[l.code]}>
                {l.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </SettingsCard>

      <SaveBar dirty={isDirty} onReset={() => reset(defaults, { keepDefaultValues: true })} />
    </form>
  );
}

export function LanguageSettingsForm() {
  const { value, defaults, hydrated, save } = useSettingsSection("languages");
  return (
    <SettingsFrame title="Languages" description="English, Hindi and Telugu language settings.">
      {hydrated ? <Form initial={value} defaults={defaults} onSave={(v) => save(v, "Language settings")} /> : <SettingsSkeleton />}
    </SettingsFrame>
  );
}
