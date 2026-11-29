import type { Metadata } from "next";
import { CancellationsView } from "@/components/admin/sales/cancellations-view";

export const metadata: Metadata = { title: "Cancellations" };

export default function Page() {
  return <CancellationsView />;
}
