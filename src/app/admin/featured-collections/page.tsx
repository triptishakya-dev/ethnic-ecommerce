import type { Metadata } from "next";
import { FeaturedCollectionsView } from "@/components/admin/marketing/featured-collections-view";

export const metadata: Metadata = { title: "Featured Collections" };

export default function Page() {
  return <FeaturedCollectionsView />;
}
