import type { Metadata } from "next";
import { PolicyPage } from "@/components/pages/policy-page";
import { shippingPolicy } from "@/data/policies";

export const metadata: Metadata = { title: "Shipping Policy" };

export default function ShippingPolicyPage() {
  return <PolicyPage doc={shippingPolicy} />;
}
