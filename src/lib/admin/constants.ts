import { SITE } from "@/lib/constants";

export const ADMIN_BRAND = {
  name: SITE.name,
  label: "Admin",
} as const;

/**
 * All demo data is anchored to this fixed "today" so charts, order dates and relative labels are
 * consistent and never depend on the real clock (which also keeps prerendering deterministic).
 */
export const DEMO_TODAY = "2026-11-29";

export const ADMIN_STORAGE_KEYS = {
  sidebar: "amagi.admin.sidebar.v1",
  navGroups: "amagi.admin.navGroups.v1",
  notificationsRead: "amagi.admin.notifRead.v1",
  language: "amagi.admin.language.v1",
} as const;

export const ADMIN_LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
] as const;

export type AdminLanguage = (typeof ADMIN_LANGUAGES)[number]["code"];

export const SIDEBAR_WIDTH = { expanded: 260, collapsed: 76 } as const;
