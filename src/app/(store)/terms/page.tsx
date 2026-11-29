import type { Metadata } from "next";
import { PolicyPage } from "@/components/pages/policy-page";
import { terms } from "@/data/policies";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return <PolicyPage doc={terms} />;
}
