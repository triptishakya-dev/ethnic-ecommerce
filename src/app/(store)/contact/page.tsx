import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import { ContactForm } from "@/components/pages/contact-form";
import { SITE, whatsappLink } from "@/lib/constants";

export const metadata: Metadata = { title: "Contact Us" };

const cards = [
  { Icon: Phone, title: "Call us", body: SITE.phone, href: `tel:${SITE.phone.replace(/\s/g, "")}`, note: "Mon–Sat, 10am – 7pm IST" },
  {
    Icon: MessageCircle,
    title: "WhatsApp",
    body: "Chat with a stylist",
    href: whatsappLink("Hi! I have a question."),
    note: "Replies within a few hours",
    external: true,
  },
  { Icon: Mail, title: "Email", body: SITE.email, href: `mailto:${SITE.email}`, note: "We reply within 24 hours" },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="We'd love to hear from you"
        eyebrow="Contact"
        description="Questions about an order, a fabric or what to wear to a wedding? Our team is happy to help."
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <Container className="py-10 sm:py-16">
        <ul className="grid gap-4 sm:grid-cols-3">
          {cards.map(({ Icon, title, body, href, note, external }) => (
            <li key={title}>
              <a
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex h-full flex-col border border-line bg-white p-6 transition-colors hover:border-burgundy"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ivory text-rose">
                  <Icon className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <p className="mt-5 text-xs font-medium uppercase tracking-[0.22em] text-muted-ink">{title}</p>
                <p className="mt-1 break-words font-heading text-xl text-burgundy">{body}</p>
                <p className="mt-2 text-xs text-muted-ink">{note}</p>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-12">
          <ContactForm />

          <aside className="space-y-6">
            <div className="border border-line bg-ivory p-6 sm:p-8">
              <h2 className="flex items-center gap-2 font-heading text-2xl text-burgundy">
                <MapPin className="h-5 w-5 text-rose" strokeWidth={1.5} /> Visit the studio
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{SITE.address}</p>
              <p className="mt-3 text-xs text-muted-ink">Visits by appointment — message us to book a viewing.</p>
            </div>
            <div className="border border-line bg-white p-6 sm:p-8">
              <h2 className="flex items-center gap-2 font-heading text-2xl text-burgundy">
                <Clock className="h-5 w-5 text-rose" strokeWidth={1.5} /> Hours
              </h2>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-ink">Monday – Saturday</dt>
                  <dd className="font-medium text-ink">10:00 – 19:00</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-ink">Sunday</dt>
                  <dd className="font-medium text-ink">WhatsApp only</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </Container>
    </>
  );
}
