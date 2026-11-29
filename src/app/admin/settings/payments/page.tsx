import type { Metadata } from "next";
import { PaymentSettingsForm } from "@/components/admin/settings/payments-form";

export const metadata: Metadata = { title: "Payment Settings" };

export default function Page() {
  return <PaymentSettingsForm />;
}
