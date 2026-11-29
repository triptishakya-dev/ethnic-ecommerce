"use client";

import { ChevronRight, CreditCard, Languages, Receipt, ScrollText, Settings, Truck, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/common/page-header";
import { settingsDemo } from "@/data/admin/settings";
import { useDemoValue } from "@/hooks/use-demo-data";
import { formatCurrency } from "@/lib/admin/format-currency";

export function SettingsHub() {
  const { value: s } = useDemoValue(settingsDemo);
  const methods = [s.payments.upi && "UPI", s.payments.card && "Cards", s.payments.netbanking && "Net banking", s.payments.cod && "COD"].filter(Boolean);
  const langs = [s.languages.enabled.en && "English", s.languages.enabled.hi && "Hindi", s.languages.enabled.te && "Telugu"].filter(Boolean);

  const cards: { href: string; title: string; icon: LucideIcon; summary: string }[] = [
    { href: "/admin/settings/general", title: "General", icon: Settings, summary: `${s.general.storeName} · ${s.general.email}` },
    { href: "/admin/settings/languages", title: "Languages", icon: Languages, summary: `${langs.join(", ")} · default ${s.languages.defaultLanguage === "en" ? "English" : s.languages.defaultLanguage === "hi" ? "Hindi" : "Telugu"}` },
    { href: "/admin/settings/shipping", title: "Shipping", icon: Truck, summary: `${formatCurrency(s.shipping.flatFee)} flat · free above ${formatCurrency(s.shipping.freeThreshold)}` },
    { href: "/admin/settings/payments", title: "Payments", icon: CreditCard, summary: methods.join(", ") || "No methods enabled" },
    { href: "/admin/settings/tax", title: "GST & tax", icon: Receipt, summary: `GSTIN ${s.tax.gstin} · prefix ${s.tax.invoicePrefix}` },
    { href: "/admin/settings/policies", title: "Store policies", icon: ScrollText, summary: "About, contact, FAQs, shipping, returns, privacy, terms" },
  ];

  return (
    <>
      <PageHeader title="Settings" description="Configure your store. These are demo settings saved in your browser only." />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <li key={c.href}>
            <Link href={c.href} className="group flex h-full items-start gap-4 rounded-xl border border-border bg-card p-5 shadow-card transition-shadow hover:shadow-pop">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-rose/14 text-brand-burgundy">
                <c.icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{c.title}</span>
                <span className="mt-0.5 block break-words text-sm text-muted-foreground">{c.summary}</span>
              </span>
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
