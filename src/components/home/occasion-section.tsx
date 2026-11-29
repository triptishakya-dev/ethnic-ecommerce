import Link from "next/link";
import { Container } from "@/components/common/container";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { T } from "@/components/common/t";
import { occasions } from "@/data/collections";
import { cn } from "@/lib/utils";

/** Editorial bento layout: a feature tile, four standard tiles and a wide closing tile. */
const layout = [
  "col-span-2 row-span-1 md:col-span-2 md:row-span-2",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-2 row-span-1 md:col-span-4",
];

export function OccasionSection() {
  return (
    <section className="bg-ivory py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Dressed for the moment"
          title={<T k="section.shopByOccasion" />}
          description="Whatever the celebration, find the look that belongs in it."
        />
        <div className="grid auto-rows-[190px] grid-cols-2 gap-3 sm:auto-rows-[240px] sm:gap-4 md:auto-rows-[230px] md:grid-cols-4 lg:auto-rows-[270px]">
          {occasions.map((o, i) => (
            <Reveal key={o.slug} delay={i * 0.06} className={cn("min-h-0", layout[i])}>
              <Link
                href={`/category/all?occasion=${o.slug}`}
                className="group relative block h-full w-full overflow-hidden bg-sage/40"
              >
                <ImageWithFallback
                  src={o.image}
                  alt={o.name}
                  fill
                  sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                  className={cn(
                    "object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105",
                    i === 5 ? "object-[50%_30%]" : "object-top",
                  )}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white sm:p-6">
                  <div>
                    <h3 className={cn("font-heading leading-tight", i === 0 ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl")}>
                      {o.name}
                    </h3>
                    <p className="mt-1 hidden text-xs text-white/85 sm:block">{o.tagline}</p>
                  </div>
                  <span
                    aria-hidden
                    className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/60 text-lg transition-all group-hover:bg-white group-hover:text-burgundy sm:flex"
                  >
                    →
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
