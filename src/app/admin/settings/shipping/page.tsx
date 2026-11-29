import type { Metadata } from "next";
import { ShippingSettingsForm } from "@/components/admin/settings/shipping-form";

export const metadata: Metadata = { title: "Shipping Settings" };

export default function Page() {
  return <ShippingSettingsForm />;
}
