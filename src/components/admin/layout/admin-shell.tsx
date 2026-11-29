"use client";

import { Suspense, type CSSProperties, type ReactNode } from "react";
import { AdminToastProvider } from "@/components/admin/common/admin-toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AdminSidebarProvider, useAdminSidebar } from "@/hooks/use-admin-sidebar";
import { SIDEBAR_WIDTH } from "@/lib/admin/constants";
import { AdminNavbar } from "./admin-navbar";
import { AdminSearchDialog } from "./admin-search-dialog";
import { AdminSidebar, SidebarSkeleton } from "./admin-sidebar";
import { MobileSidebar } from "./mobile-sidebar";

function ShellFrame({ children }: { children: ReactNode }) {
  const { collapsed } = useAdminSidebar();
  const width = collapsed ? SIDEBAR_WIDTH.collapsed : SIDEBAR_WIDTH.expanded;

  return (
    <div className="admin-theme flex min-h-dvh flex-1 flex-col" style={{ "--sidebar-w": `${width}px` } as CSSProperties}>
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-lg focus:bg-brand-burgundy focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      {/* Desktop / tablet sidebar */}
      <aside
        data-collapsed={collapsed}
        className="no-print fixed inset-y-0 left-0 z-40 hidden w-[var(--sidebar-w)] border-r border-border bg-white transition-[width] duration-300 ease-out md:block"
      >
        <Suspense fallback={<SidebarSkeleton collapsed={collapsed} />}>
          <AdminSidebar collapsed={collapsed} showCollapseToggle />
        </Suspense>
      </aside>

      <MobileSidebar />

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col transition-[padding] duration-300 ease-out md:pl-[var(--sidebar-w)]">
        <AdminNavbar />
        <main id="admin-main" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1500px]">{children}</div>
        </main>
      </div>

      <AdminSearchDialog />
    </div>
  );
}

/** Responsive admin chrome: collapsible sidebar, mobile drawer, sticky navbar. */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <AdminSidebarProvider>
      <TooltipProvider delayDuration={150}>
        <AdminToastProvider>
          <ShellFrame>{children}</ShellFrame>
        </AdminToastProvider>
      </TooltipProvider>
    </AdminSidebarProvider>
  );
}
