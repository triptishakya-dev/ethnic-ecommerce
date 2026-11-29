import type { Metadata } from "next";
import { LanguageSettingsForm } from "@/components/admin/settings/languages-form";

export const metadata: Metadata = { title: "Languages" };

export default function Page() {
  return <LanguageSettingsForm />;
}
