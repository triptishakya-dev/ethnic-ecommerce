import type { Metadata } from "next";
import { PolicyPage } from "@/components/pages/policy-page";
import { privacyPolicy } from "@/data/policies";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return <PolicyPage doc={privacyPolicy} />;
}
