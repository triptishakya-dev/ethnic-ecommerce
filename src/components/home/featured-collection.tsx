import Link from "next/link";
import { Container } from "@/components/common/container";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { T } from "@/components/common/t";
import { collections } from "@/data/collections";
import { getProductsByCollection } from "@/lib/products";

export function FeaturedCollection() {
  return (
    <section className="overflow-hidden bg-ivory py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Curated edits"
          title={<T k="section.collections" />}
          description="Stories told in silk, pastels and jewel tones — gathered into collections."
        />
      </Container>
      <Container>
        <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 sm:scroll-px-6 scrollbar-none sm:-mx-6 sm:gap-4 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
          {collections.map((c, i) => {
            const count = getProductsByCollection(c.slug).length;
            return (
              <li key={c.slug} className="w-[68vw] max-w-[320px] shrink-0 snap-start sm:w-[44vw] lg:w-auto lg:max-w-none">
                <Reveal delay={i * 0.07}>
                  <Link href={`/collections/${c.slug}`} className="group block">
                    <div className="relative aspect-[3/4] overflow-hidden bg-sage/40">
                      <ImageWithFallback
                        src={c.image}
                        alt={c.name}
                        fill
                        sizes="(min-width: 1024px) 20vw, 68vw"
                        className="object-cover object-top transition-transform duration-[900ms] ease-out group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 bg-white/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-burgundy">
                        {count} {count === 1 ? "piece" : "pieces"}
                      </span>
                    </div>
                    <div className="pt-4">
                      <h3 className="font-heading text-xl text-ink transition-colors group-hover:text-burgundy">
                        {c.name}
                      </h3>
                      <p className="mt-1 text-sm text-muted-ink">{c.tagline}</p>
                      <span className="mt-3 inline-block border-b border-burgundy pb-0.5 text-[11px] font-medium uppercase tracking-[0.2em] text-burgundy">
                        Explore
                      </span>
                    </div>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
