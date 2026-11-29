import { HandHeart, Leaf, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/common/container";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { PageHeader } from "@/components/common/page-header";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { Button } from "@/components/ui/button";
import { aboutImage } from "@/data/collections";
import { portrait } from "@/data/images";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = { title: "About Us" };

const values = [
  {
    Icon: HandHeart,
    title: "Made by hand, chosen with care",
    body: "We work directly with weaving clusters in Varanasi, Kanchipuram, Chanderi and Kutch, and inspect every piece before it leaves our studio.",
  },
  {
    Icon: Leaf,
    title: "Fair to everyone in the chain",
    body: "Artisans set their own prices and are paid on delivery of the loom, so a purchase here supports livelihoods rather than middlemen.",
  },
  {
    Icon: Sparkles,
    title: "Modern, never fussy",
    body: "Our edit leans towards wearable colour and clean silhouettes — heirloom craft with a contemporary eye.",
  },
];

const stats = [
  { n: "12", l: "Weaving clusters" },
  { n: "40+", l: "Artisan families" },
  { n: "18k", l: "Orders delivered" },
  { n: "4.8★", l: "Average rating" },
];

const timeline = [
  { y: "2018", t: "A single rail of Banarasi sarees in a Chandni Chowk lane." },
  { y: "2020", t: "We moved online and began shipping across India." },
  { y: "2023", t: "Launched our festive and bridal lehenga studio." },
  { y: "2026", t: "A boutique of 300+ pieces, still chosen one at a time." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="Craft, colour and a love for the drape"
        eyebrow="Our story"
        description={`${SITE.name} began with a simple belief: the best clothes in India are made slowly, by hand — and deserve to be worn often.`}
        crumbs={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      <section className="py-14 sm:py-24">
        <Container className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden bg-ivory">
              <ImageWithFallback src={aboutImage} alt="A model in a gold floral lehenga" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[50%_25%]" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-rose-dark">Since 2018</p>
            <h2 className="mt-3 font-heading text-3xl text-ink sm:text-4xl">From a Chandni Chowk lane to your wardrobe</h2>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-ink/80">
              <p>
                Our founder grew up watching her grandmother choose a saree the way others choose a friend — slowly,
                by touch, with a story attached. That ritual is what we wanted to bring online.
              </p>
              <p>
                Today we travel to looms and workshops across the country, bring home the pieces we&apos;d wear
                ourselves, and photograph them honestly so you know exactly what you&apos;re getting.
              </p>
            </div>
            <Button asChild variant="brand" size="cta" className="mt-8">
              <Link href="/category/all">Explore the boutique</Link>
            </Button>
          </Reveal>
        </Container>
      </section>

      <section className="bg-burgundy py-14 text-white sm:py-16">
        <Container>
          <ul className="grid grid-cols-2 gap-8 text-center lg:grid-cols-4">
            {stats.map((s) => (
              <li key={s.l}>
                <p className="font-heading text-4xl sm:text-5xl">{s.n}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.22em] text-white/70">{s.l}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-14 sm:py-24">
        <Container>
          <SectionHeading eyebrow="What we stand for" title="Our values" />
          <ul className="grid gap-5 md:grid-cols-3">
            {values.map(({ Icon, title, body }, i) => (
              <li key={title}>
                <Reveal delay={i * 0.08} className="h-full">
                  <div className="h-full border border-line bg-white p-7 sm:p-9">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-rose">
                      <Icon className="h-6 w-6" strokeWidth={1.4} />
                    </span>
                    <h3 className="mt-5 font-heading text-xl text-burgundy">{title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink/75">{body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-ivory py-14 sm:py-24">
        <Container className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <SectionHeading align="left" eyebrow="Milestones" title="How we got here" />
            <ol className="relative space-y-8 border-l border-rose/40 pl-8">
              {timeline.map((t) => (
                <li key={t.y} className="relative">
                  <span className="absolute -left-[2.45rem] top-1 h-3 w-3 rounded-full border-2 border-rose bg-ivory" aria-hidden />
                  <p className="font-heading text-2xl text-burgundy">{t.y}</p>
                  <p className="mt-1 text-[15px] text-ink/80">{t.t}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            <div className="relative mt-8 aspect-[3/4] overflow-hidden bg-sage/40">
              <ImageWithFallback src={portrait("greenSari", 700)} alt="Emerald silk saree" fill sizes="(min-width: 1024px) 25vw, 45vw" className="object-cover object-top" />
            </div>
            <div className="relative aspect-[3/4] overflow-hidden bg-sage/40">
              <ImageWithFallback src={portrait("blueScarf", 700)} alt="Blue chanderi dupatta" fill sizes="(min-width: 1024px) 25vw, 45vw" className="object-cover object-top" />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
