import { Gem, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { T } from "@/components/common/t";

const benefits = [
  {
    Icon: Gem,
    title: "Quality Collections",
    body: "Every piece is hand-checked for weave, finish and colour before it ships.",
  },
  {
    Icon: ShieldCheck,
    title: "Secure Payments",
    body: "Pay by card, UPI, net banking or cash on delivery — safe and encrypted.",
  },
  {
    Icon: Truck,
    title: "Reliable Shipping",
    body: "Insured delivery across India, with tracking from our door to yours.",
  },
  {
    Icon: MessageCircle,
    title: "WhatsApp Support",
    body: "Styling advice and order help from a real person, seven days a week.",
  },
];

export function BenefitsSection() {
  return (
    <section className="bg-sage/45 py-16 sm:py-20">
      <Container>
        <SectionHeading eyebrow="The Demo promise" title={<T k="section.whyUs" />} />
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ Icon, title, body }, i) => (
            <li key={title}>
              <Reveal delay={i * 0.08} className="flex flex-col items-center text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-burgundy">
                  <Icon className="h-7 w-7" strokeWidth={1.3} />
                </span>
                <h3 className="mt-5 font-heading text-xl text-ink">{title}</h3>
                <p className="mt-2 max-w-[17rem] text-sm leading-relaxed text-ink/70">{body}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
