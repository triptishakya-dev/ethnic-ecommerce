import type { Metadata } from "next";
import { ReviewsView } from "@/components/admin/marketing/reviews-view";

export const metadata: Metadata = { title: "Customer Reviews" };

export default function Page() {
  return <ReviewsView />;
}
