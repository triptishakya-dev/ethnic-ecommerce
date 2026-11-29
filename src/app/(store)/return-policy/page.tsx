import type { Metadata } from "next";
import { PolicyPage } from "@/components/pages/policy-page";
import { returnPolicy } from "@/data/policies";

export const metadata: Metadata = { title: "Return Policy" };

export default function ReturnPolicyPage() {
  return <PolicyPage doc={returnPolicy} />;
}
