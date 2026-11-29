import type { Metadata } from "next";
import { Suspense } from "react";
import { NotificationsView } from "@/components/admin/notifications/notifications-view";

export const metadata: Metadata = { title: "Notifications" };

export default function Page() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" aria-hidden />}>
      <NotificationsView />
    </Suspense>
  );
}
