import type { Metadata } from "next";
import { ReturnsView } from "@/components/admin/sales/returns-view";

export const metadata: Metadata = { title: "Returns" };

export default function Page() {
  return <ReturnsView />;
}
