"use client";

import { ExternalLink, Globe, Menu, PanelLeft, Search } from "lucide-react";
import Link from "next/link";
import { Suspense, useSyncExternalStore } from "react";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAdminSidebar } from "@/hooks/use-admin-sidebar";
import { ADMIN_LANGUAGES, ADMIN_STORAGE_KEYS, type AdminLanguage } from "@/lib/admin/constants";
import { createPersistentStore } from "@/lib/persistent-store";
import { AdminPageTitle, AdminPageTitleSkeleton } from "./admin-page-title";
import { openAdminSearch } from "./admin-search-dialog";
import { NotificationsMenu } from "./notifications-menu";
import { ProfileMenu } from "./profile-menu";

const languageStore = createPersistentStore<AdminLanguage>(ADMIN_STORAGE_KEYS.language, "en");

const iconBtn =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-foreground/75 transition-colors hover:bg-muted hover:text-foreground";

export function AdminNavbar() {
  const { toggle, collapsed } = useAdminSidebar();
  const { toast } = useAdminToast();
  const language = useSyncExternalStore(languageStore.subscribe, languageStore.getSnapshot, languageStore.getServerSnapshot);

  return (
    <header className="no-print sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-white/90 px-3 backdrop-blur supports-[backdrop-filter]:bg-white/80 sm:gap-3 sm:px-5 lg:px-8">
      {/* Left: toggle, breadcrumb and title */}
      <button type="button" onClick={toggle} aria-label="Toggle sidebar" className={iconBtn}>
        <Menu className="h-5 w-5 md:hidden" strokeWidth={1.8} />
        <PanelLeft className="hidden h-5 w-5 md:block" strokeWidth={1.8} aria-hidden data-collapsed={collapsed} />
      </button>

      <div className="min-w-0 flex-1">
        <Suspense fallback={<AdminPageTitleSkeleton />}>
          <AdminPageTitle />
        </Suspense>
      </div>

      {/* Right: search, language, notifications, store preview, profile */}
      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
        <button
          type="button"
          onClick={openAdminSearch}
          aria-label="Search"
          className="hidden h-10 w-60 items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted xl:flex"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Search…</span>
          <kbd className="rounded border border-border bg-white px-1.5 py-0.5 text-[10px]">Ctrl K</kbd>
        </button>
        <button type="button" onClick={openAdminSearch} aria-label="Search" className={`${iconBtn} xl:hidden`}>
          <Search className="h-[19px] w-[19px]" strokeWidth={1.7} />
        </button>

        <div className="hidden sm:block">
          <Select
            value={language}
            onValueChange={(v) => {
              languageStore.set(v as AdminLanguage);
              const picked = ADMIN_LANGUAGES.find((l) => l.code === v);
              toast({
                title: `Language set to ${picked?.label}`,
                description: "Demo preference only — admin screens stay in English.",
                tone: "info",
              });
            }}
          >
            <SelectTrigger
              aria-label="Admin language"
              className="h-10 w-auto gap-1.5 border-0 bg-transparent px-2.5 text-sm shadow-none hover:bg-muted focus-visible:ring-0 [&>svg:last-child]:hidden"
            >
              <Globe className="h-[18px] w-[18px] text-foreground/75" strokeWidth={1.7} />
              <SelectValue>{language.toUpperCase()}</SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              {ADMIN_LANGUAGES.map((l) => (
                <SelectItem key={l.code} value={l.code}>
                  {l.native}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <NotificationsMenu />

        <Link
          href="/"
          target="_blank"
          rel="noopener"
          aria-label="Preview store"
          className="hidden h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted sm:flex"
        >
          <ExternalLink className="h-4 w-4" />
          <span className="hidden xl:inline">Preview store</span>
        </Link>

        <ProfileMenu />
      </div>
    </header>
  );
}
