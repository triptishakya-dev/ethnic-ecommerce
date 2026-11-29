"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { ADMIN_STORAGE_KEYS } from "@/lib/admin/constants";
import { createPersistentStore } from "@/lib/persistent-store";

/** `null` = user hasn't chosen: rail on tablets, full sidebar on laptops and up. */
const prefStore = createPersistentStore<boolean | null>(ADMIN_STORAGE_KEYS.sidebar, null);

function useMediaQuery(query: string, serverValue: boolean): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

interface AdminSidebarContextValue {
  /** Desktop/tablet rail mode. */
  collapsed: boolean;
  toggleCollapsed: () => void;
  setCollapsed: (v: boolean) => void;
  /** Mobile drawer. */
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
  /** The navbar toggle: opens the drawer on phones, collapses the sidebar elsewhere. */
  toggle: () => void;
}

const AdminSidebarContext = createContext<AdminSidebarContextValue | null>(null);

export function AdminSidebarProvider({ children }: { children: ReactNode }) {
  const pref = useSyncExternalStore(prefStore.subscribe, prefStore.getSnapshot, prefStore.getServerSnapshot);
  const isLg = useMediaQuery("(min-width: 1024px)", true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const collapsed = pref ?? !isLg;

  const setCollapsed = useCallback((v: boolean) => prefStore.set(v), []);
  const toggleCollapsed = useCallback(() => {
    const current = prefStore.getSnapshot() ?? !window.matchMedia("(min-width: 1024px)").matches;
    prefStore.set(!current);
  }, []);

  const toggle = useCallback(() => {
    if (window.matchMedia("(min-width: 768px)").matches) toggleCollapsed();
    else setMobileOpen((o) => !o);
  }, [toggleCollapsed]);

  const value = useMemo(
    () => ({ collapsed, toggleCollapsed, setCollapsed, mobileOpen, setMobileOpen, toggle }),
    [collapsed, toggleCollapsed, setCollapsed, mobileOpen, toggle],
  );

  return <AdminSidebarContext.Provider value={value}>{children}</AdminSidebarContext.Provider>;
}

export function useAdminSidebar(): AdminSidebarContextValue {
  const ctx = useContext(AdminSidebarContext);
  if (!ctx) throw new Error("useAdminSidebar must be used inside <AdminSidebarProvider>");
  return ctx;
}
