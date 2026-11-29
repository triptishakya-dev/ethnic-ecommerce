import type { Metadata } from "next";
import { PolicySettingsForm } from "@/components/admin/settings/policies-form";

export const metadata: Metadata = { title: "Store Policies" };

export default function Page() {
  return <PolicySettingsForm />;
}
