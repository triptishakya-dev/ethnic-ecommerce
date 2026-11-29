import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { T } from "@/components/common/t";
import { products } from "@/data/products";
import { cn } from "@/lib/utils";

const tiles = [
  { label: "Under ₹1,999", sub: "Everyday essentials", href: "/category/all?maxPrice=1999", test: (p: number) => p <= 1999, tone: "bg-sage/60 text-ink" },
  { label: "Under ₹2,999", sub: "Festive favourites", href: "/category/all?maxPrice=2999", test: (p: number) => p <= 2999, tone: "bg-ivory text-ink border border-line" },
  { label: "Under ₹4,999", sub: "Occasion-ready", href: "/category/all?maxPrice=4999", test: (p: number) => p <= 4999, tone: "bg-rose-dark text-white" },
  { label: "Premium Collection", sub: "Heirloom & bridal", href: "/category/all?minPrice=5000", test: (p: number) => p >= 5000, tone: "bg-burgundy text-white" },
];

export function PriceCategorySection() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Find your range"
          title={<T k="section.shopByPrice" />}
          description="Beautiful choices at every budget."
        />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {tiles.map((t, i) => {
            const count = products.filter((p) => t.test(p.price)).length;
            return (
              <Reveal key={t.label} delay={i * 0.07}>
                <Link
                  href={t.href}
                  className={cn(
                    "group flex min-h-[170px] flex-col justify-between p-5 transition-transform duration-300 hover:-translate-y-1 sm:min-h-[220px] sm:p-7",
                    t.tone,
                  )}
                >
                  <span className="flex justify-end">
                    <ArrowUpRight className="h-5 w-5 opacity-70 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                  <span>
                    <span className="block font-heading text-2xl leading-tight sm:text-3xl">{t.label}</span>
                    <span className="mt-2 block text-xs uppercase tracking-[0.18em] opacity-80">
                      {t.sub} · {count} styles
                    </span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
