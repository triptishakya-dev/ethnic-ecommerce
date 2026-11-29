import type { Metadata } from "next";
import { BannersView } from "@/components/admin/marketing/banners-view";

export const metadata: Metadata = { title: "Homepage Banners" };

export default function Page() {
  return <BannersView />;
}
