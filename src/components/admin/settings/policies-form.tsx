"use client";

import { useState } from "react";
import { adminTextarea } from "@/components/admin/common/form-controls";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { AdminCard } from "@/components/admin/common/admin-card";
import { Button } from "@/components/ui/button";
import { POLICY_LABELS } from "@/data/admin/settings";
import { cn } from "@/lib/utils";
import type { PolicyKey, PolicySettings } from "@/types/admin/settings";
import { SettingsFrame, SettingsSkeleton, useSettingsSection } from "./settings-shell";

const KEYS = Object.keys(POLICY_LABELS) as PolicyKey[];
const MIN = 20;
const MAX = 20000;

function Editor({ initial, defaults, onSave }: { initial: PolicySettings; defaults: PolicySettings; onSave: (v: PolicySettings) => void }) {
  const { toast } = useAdminToast();
  const [key, setKey] = useState<PolicyKey>("about");
  const [saved, setSaved] = useState(initial);
  const [drafts, setDrafts] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  const text = drafts[key];
  const dirty = (k: PolicyKey) => drafts[k] !== saved[k];

  const save = () => {
    const t = text.trim();
    if (t.length < MIN) return setError(`Write at least ${MIN} characters.`);
    if (t.length > MAX) return setError(`Keep it under ${MAX.toLocaleString("en-IN")} characters.`);
    const next = { ...saved, [key]: t };
    setSaved(next);
    setDrafts((d) => ({ ...d, [key]: t }));
    setError(null);
    onSave(next);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <nav aria-label="Policies" className="scrollbar-none flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            aria-current={k === key ? "page" : undefined}
            onClick={() => {
              setKey(k);
              setError(null);
            }}
            className={cn("flex h-10 shrink-0 items-center justify-between gap-2 rounded-lg px-3 text-left text-sm font-medium transition-colors", k === key ? "bg-brand-rose/16 text-brand-burgundy" : "text-muted-foreground hover:bg-muted hover:text-foreground")}
          >
            {POLICY_LABELS[k]}
            {dirty(k) && <span className="h-2 w-2 rounded-full bg-warning" aria-label="Unsaved changes" />}
          </button>
        ))}
      </nav>

      <AdminCard title={POLICY_LABELS[key]} description="Plain text. Use blank lines between sections.">
        <label htmlFor="policy-text" className="sr-only">
          {POLICY_LABELS[key]} text
        </label>
        <textarea
          id="policy-text"
          value={text}
          onChange={(e) => {
            setDrafts((d) => ({ ...d, [key]: e.target.value }));
            setError(null);
          }}
          rows={18}
          aria-invalid={error ? true : undefined}
          className={`${adminTextarea} min-h-[22rem] font-mono text-[13px]`}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className={error ? "text-danger-fg" : "text-muted-foreground"} role={error ? "alert" : undefined}>
            {error ?? `${text.length.toLocaleString("en-IN")} characters`}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button
            variant="outline"
            className="h-10 bg-white"
            onClick={() => {
              setDrafts((d) => ({ ...d, [key]: defaults[key] }));
              setError(null);
              toast({ title: `${POLICY_LABELS[key]} reset to default text`, description: "Save to keep it.", tone: "info" });
            }}
          >
            Reset to default
          </Button>
          <Button variant="outline" className="h-10 bg-white" disabled={!dirty(key)} onClick={() => setDrafts((d) => ({ ...d, [key]: saved[key] }))}>
            Discard changes
          </Button>
          <Button className="h-10" disabled={!dirty(key)} onClick={save}>
            Save {POLICY_LABELS[key].toLowerCase()}
          </Button>
        </div>
      </AdminCard>
    </div>
  );
}

export function PolicySettingsForm() {
  const { value, defaults, hydrated, save } = useSettingsSection("policies");
  return (
    <SettingsFrame title="Store Policies" description="Edit the text of your store policies. These are not connected to the storefront pages in this demo.">
      {hydrated ? <Editor initial={value} defaults={defaults} onSave={(v) => save(v, "Policy")} /> : <SettingsSkeleton />}
    </SettingsFrame>
  );
}
