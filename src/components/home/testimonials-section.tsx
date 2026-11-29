import { Quote, Star } from "lucide-react";
import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { T } from "@/components/common/t";
import { testimonials } from "@/data/testimonials";

export function TestimonialsSection() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading eyebrow="Kind words" title={<T k="section.testimonials" />} />
        <ul className="grid gap-5 md:grid-cols-3 lg:gap-8">
          {testimonials.map((t, i) => (
            <li key={t.id}>
              <Reveal delay={i * 0.1} className="h-full">
                <figure className="flex h-full flex-col border border-line bg-white p-7 sm:p-9">
                  <Quote className="h-8 w-8 text-rose/60" strokeWidth={1.2} />
                  <div className="mt-4 flex gap-0.5" role="img" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star
                        key={s}
                        className={s < t.rating ? "h-4 w-4 fill-rose stroke-rose" : "h-4 w-4 stroke-line"}
                      />
                    ))}
                  </div>
                  <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ink/85">
                    “{t.text}”
                  </blockquote>
                  <figcaption className="mt-6 border-t border-line pt-4">
                    <p className="font-heading text-lg text-burgundy">{t.name}</p>
                    <p className="text-xs text-muted-ink">
                      {t.city} · Bought {t.product}
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
