"use client";

import { Suspense } from "react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useAdminSidebar } from "@/hooks/use-admin-sidebar";
import { AdminSidebar, SidebarSkeleton } from "./admin-sidebar";

/** Slide-in drawer used below 768px. Overlay and close button come from the Sheet primitive. */
export function MobileSidebar() {
  const { mobileOpen, setMobileOpen } = useAdminSidebar();

  return (
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
      <SheetContent side="left" className="w-[18rem] max-w-[86vw] gap-0 border-r border-border p-0 md:hidden [&>button]:right-3 [&>button]:top-4">
        <SheetTitle className="sr-only">Admin navigation</SheetTitle>
        <SheetDescription className="sr-only">Browse the admin sections</SheetDescription>
        <Suspense fallback={<SidebarSkeleton collapsed={false} />}>
          <AdminSidebar collapsed={false} onNavigate={() => setMobileOpen(false)} />
        </Suspense>
      </SheetContent>
    </Sheet>
  );
}
