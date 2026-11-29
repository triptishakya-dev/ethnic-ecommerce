import type { Metadata } from "next";
import { TaxSettingsForm } from "@/components/admin/settings/tax-form";

export const metadata: Metadata = { title: "GST & Tax Settings" };

export default function Page() {
  return <TaxSettingsForm />;
}
