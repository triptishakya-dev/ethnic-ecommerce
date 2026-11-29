"use client";

import { usePathname } from "next/navigation";
import { getAdminCrumbs } from "@/lib/admin/nav";
import { AdminBreadcrumb } from "./breadcrumb";

/** Breadcrumb + page title derived from the URL. Reads the pathname, so render it inside <Suspense>. */
export function AdminPageTitle() {
  const pathname = usePathname();
  const { crumbs, title } = getAdminCrumbs(pathname);

  return (
    <>
      <div className="hidden md:block">
        <AdminBreadcrumb crumbs={crumbs} />
      </div>
      <p className="truncate text-[15px] font-semibold leading-tight text-foreground md:text-base">{title}</p>
    </>
  );
}

export function AdminPageTitleSkeleton() {
  return (
    <>
      <div className="hidden h-4 w-40 animate-pulse rounded bg-muted md:block" />
      <div className="mt-1 h-5 w-32 animate-pulse rounded bg-muted" />
    </>
  );
}
