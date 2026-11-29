import type { Metadata } from "next";
import { SettingsHub } from "@/components/admin/settings/settings-hub";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return <SettingsHub />;
}
