"use client";

import { ArrowLeft, Info, RotateCcw } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { PageHeader } from "@/components/admin/common/page-header";
import { Button } from "@/components/ui/button";
import { settingsDemo } from "@/data/admin/settings";
import { useDemoValue } from "@/hooks/use-demo-data";
import type { AdminSettings } from "@/types/admin/settings";

type Section = Exclude<keyof AdminSettings, "id">;

/** Reads and saves one section of the demo settings (localStorage only). */
export function useSettingsSection<K extends Section>(key: K) {
  const { value, hydrated, patch } = useDemoValue(settingsDemo);
  const { toast } = useAdminToast();
  const save = (next: AdminSettings[K], label: string) => {
    patch({ [key]: next } as Partial<AdminSettings>);
    toast({ title: `${label} saved (demo)`, description: "Stored in this browser only — the storefront isn't connected.", tone: "success" });
  };
  const defaults = settingsDemo.seed[key];
  return { value: value[key], defaults, hydrated, save };
}

export function SettingsFrame({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <>
      <Link href="/admin/settings" className="hit-area -mt-2 mb-4 inline-flex items-center gap-1.5 py-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> All settings
      </Link>
      <PageHeader title={title} description={description} />
      <p className="mb-5 flex gap-2 rounded-lg bg-info/10 px-3 py-2.5 text-xs leading-relaxed text-info-fg">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        Demo settings: changes are saved in your browser and don&apos;t change the live storefront or any real payment, shipping or tax system.
      </p>
      {children}
    </>
  );
}

export function SettingsSkeleton() {
  return <div className="h-96 animate-pulse rounded-xl bg-muted" aria-hidden />;
}

export function SettingsCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <AdminCard title={title} description={description} className="mb-6">
      {children}
    </AdminCard>
  );
}

export function SaveBar({ dirty, onReset, saving }: { dirty: boolean; onReset: () => void; saving?: boolean }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {dirty ? "You have unsaved changes." : "All changes saved."}
      </p>
      <div className="flex gap-2">
        <Button type="button" variant="outline" className="h-10 bg-white" onClick={onReset}>
          <RotateCcw /> Reset to defaults
        </Button>
        <Button type="submit" className="h-10" disabled={!dirty || saving}>
          Save changes
        </Button>
      </div>
    </div>
  );
}
