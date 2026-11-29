import Link from "next/link";
import { Container } from "@/components/common/container";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { T } from "@/components/common/t";
import { categories } from "@/data/categories";

export function CategorySection() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Explore"
          title={<T k="section.shopByCategory" />}
          description="From six yards of silk to the perfect finishing dupatta."
        />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {categories.map((cat, i) => (
            <Reveal key={cat.slug} delay={i * 0.08}>
              <Link
                href={`/category/${cat.slug}`}
                className="group relative block aspect-[3/4] overflow-hidden bg-ivory"
              >
                <ImageWithFallback
                  src={cat.image}
                  alt={`${cat.name} collection`}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover object-top transition-transform duration-[900ms] ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-burgundy/80 via-burgundy/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
                  <p className="text-[10px] uppercase tracking-[0.26em] text-white/80 sm:text-[11px]">{cat.tagline}</p>
                  <h3 className="mt-1.5 font-heading text-2xl sm:text-3xl">{cat.name}</h3>
                  <span className="mt-3 inline-block border-b border-white/60 pb-0.5 text-[11px] uppercase tracking-[0.22em] transition-all group-hover:border-white sm:mt-4">
                    Shop now
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
