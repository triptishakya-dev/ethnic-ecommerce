import type { Metadata } from "next";
import { GeneralSettingsForm } from "@/components/admin/settings/general-form";

export const metadata: Metadata = { title: "General Settings" };

export default function Page() {
  return <GeneralSettingsForm />;
}
