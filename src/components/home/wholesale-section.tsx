import { Check, MessageCircle, Package, Store } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/constants";

const retail = ["Shop individual pieces, one at a time", "Curated collections for every occasion", "Free shipping above ₹2,999"];
const wholesale = ["Bulk orders from 10 pieces", "Boutique & reseller pricing", "Dedicated account manager"];

export function WholesaleSection() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Two ways to shop"
          title="Retail & Wholesale"
          description="Whether you're dressing yourself or stocking a boutique, we've got you covered."
        />
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-8">
          <Reveal>
            <div className="flex h-full flex-col border border-line bg-ivory p-7 sm:p-10">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-rose">
                <Store className="h-6 w-6" strokeWidth={1.4} />
              </span>
              <p className="mt-6 text-xs font-medium uppercase tracking-[0.28em] text-rose-dark">For you</p>
              <h3 className="mt-2 font-heading text-3xl text-burgundy sm:text-4xl">Retail</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-ink">
                Discover handpicked pieces and wear something that tells a story.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-ink">
                {retail.map((r) => (
                  <li key={r} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-rose" strokeWidth={2} /> {r}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-3 pt-9 sm:flex-row">
                <Button asChild variant="brand" size="cta">
                  <Link href="/category/all">Shop products</Link>
                </Button>
                <Button asChild variant="brand-outline" size="cta">
                  <Link href="/collections/silk-edit">Explore collections</Link>
                </Button>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="flex h-full flex-col bg-ink p-7 text-white sm:p-10">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage text-ink">
                <Package className="h-6 w-6" strokeWidth={1.4} />
              </span>
              <p className="mt-6 text-xs font-medium uppercase tracking-[0.28em] text-sage">For business</p>
              <h3 className="mt-2 font-heading text-3xl sm:text-4xl">Wholesale</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-white/75">
                Stock your store with authentic handloom pieces at trade prices.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-white/90">
                {wholesale.map((w) => (
                  <li key={w} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage" strokeWidth={2} /> {w}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-3 pt-9 sm:flex-row">
                <Button asChild variant="brand-light" size="cta">
                  <Link href="/wholesale">Wholesale enquiry</Link>
                </Button>
                <Button
                  asChild
                  size="cta"
                  className="rounded-none border border-white/40 bg-transparent uppercase tracking-[0.16em] text-white hover:bg-white/10"
                >
                  <a
                    href={whatsappLink("Hi! I'm interested in wholesale / bulk orders.")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp us
                  </a>
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
