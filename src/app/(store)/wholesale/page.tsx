import { BadgePercent, ClipboardList, MessageCircle, PackageCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/common/container";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { PageHeader } from "@/components/common/page-header";
import { SectionHeading } from "@/components/common/section-heading";
import { WholesaleForm } from "@/components/pages/wholesale-form";
import { Button } from "@/components/ui/button";
import { wholesaleImage } from "@/data/collections";
import { whatsappLink } from "@/lib/constants";

export const metadata: Metadata = { title: "Wholesale" };

const benefits = [
  { Icon: BadgePercent, title: "Trade pricing", body: "Tiered discounts from 10 pieces, with better rates as you scale." },
  { Icon: PackageCheck, title: "Mixed-design orders", body: "Combine sarees, lehengas and dupattas to reach each tier." },
  { Icon: Truck, title: "Insured bulk shipping", body: "Carefully packed, insured and tracked to your door." },
  { Icon: ClipboardList, title: "Account manager", body: "One point of contact for samples, restocks and returns." },
];

const tiers = [
  { qty: "10 – 24 pieces", off: "Up to 20% off retail", note: "Mixed designs allowed" },
  { qty: "25 – 49 pieces", off: "Up to 28% off retail", note: "Priority dispatch" },
  { qty: "50+ pieces", off: "Up to 35% off retail", note: "Custom colourways on request" },
];

const steps = [
  "Send an enquiry or message us on WhatsApp.",
  "Receive our catalogue and tiered price list within a day.",
  "Order a sample set, or confirm your bulk order with an advance.",
  "We pack, insure and ship — with tracking and restock support.",
];

export default function WholesalePage() {
  return (
    <>
      <PageHeader
        title="Stock your store with heirloom craft"
        eyebrow="Wholesale"
        description="Trade pricing on authentic handloom sarees, lehengas and dupattas for boutiques, resellers and stylists."
        crumbs={[{ label: "Home", href: "/" }, { label: "Wholesale" }]}
      >
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="brand" size="cta">
            <Link href="#enquiry">Send an enquiry</Link>
          </Button>
          <Button asChild variant="brand-outline" size="cta">
            <a href={whatsappLink("Hi! I'm interested in wholesale / bulk orders.")} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" /> WhatsApp us
            </a>
          </Button>
        </div>
      </PageHeader>

      <section className="py-14 sm:py-20">
        <Container>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map(({ Icon, title, body }) => (
              <li key={title} className="border border-line bg-white p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ivory text-rose">
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <h2 className="mt-4 font-heading text-xl text-burgundy">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink/75">{body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-ivory py-14 sm:py-20">
        <Container className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading align="left" eyebrow="Pricing" title="Simple volume tiers" className="mb-8" />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[22rem] border border-line bg-white text-sm">
                <thead className="bg-white text-left text-xs uppercase tracking-[0.14em] text-ink">
                  <tr>
                    <th scope="col" className="px-4 py-3">Order size</th>
                    <th scope="col" className="px-4 py-3">Discount</th>
                    <th scope="col" className="px-4 py-3">Perk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {tiers.map((t) => (
                    <tr key={t.qty}>
                      <th scope="row" className="px-4 py-4 text-left font-medium text-ink">{t.qty}</th>
                      <td className="px-4 py-4 font-medium text-burgundy">{t.off}</td>
                      <td className="px-4 py-4 text-ink/75">{t.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted-ink">Indicative demo pricing. Final quotes depend on designs and availability.</p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden bg-sage/40">
            <ImageWithFallback src={wholesaleImage} alt="Two models in ornate lehengas" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[50%_25%]" />
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container>
          <SectionHeading eyebrow="How it works" title="From enquiry to delivery" />
          <ol className="grid gap-5 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s} className="relative border-t-2 border-burgundy pt-5">
                <span className="font-heading text-4xl text-rose-dark">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/80">{s}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="bg-ivory py-14 sm:py-20">
        <Container className="max-w-4xl">
          <WholesaleForm />
        </Container>
      </section>
    </>
  );
}
