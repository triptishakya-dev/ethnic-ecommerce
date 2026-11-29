import type { Metadata } from "next";
import { RefundsView } from "@/components/admin/sales/refunds-view";

export const metadata: Metadata = { title: "Refunds" };

export default function Page() {
  return <RefundsView />;
}
