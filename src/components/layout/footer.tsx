import { Banknote, CreditCard, Landmark, Mail, MapPin, Phone, Smartphone, Wallet } from "lucide-react";
import Link from "next/link";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "@/components/common/brand-icons";
import { footerLinks } from "@/data/navigation";
import { SITE, whatsappLink } from "@/lib/constants";
import { BackToTop } from "./back-to-top";
import { FooterColumn } from "./footer-column";

const linkClass = "text-sm text-ivory/75 transition-colors hover:text-white";

const socials = [
  { label: "Instagram", href: SITE.instagramUrl, Icon: InstagramIcon },
  { label: "Facebook", href: SITE.facebookUrl, Icon: FacebookIcon },
  { label: "YouTube", href: SITE.youtubeUrl, Icon: YoutubeIcon },
];

const payments = [
  { label: "Cards", Icon: CreditCard },
  { label: "UPI", Icon: Smartphone },
  { label: "Net Banking", Icon: Landmark },
  { label: "Wallets", Icon: Wallet },
  { label: "Cash on Delivery", Icon: Banknote },
];

function LinkList({ links }: { links: { label: string; href: string }[] }) {
  return (
    <ul className="space-y-3">
      {links.map((l) => (
        <li key={l.label}>
          <Link href={l.href} className={linkClass}>
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto bg-burgundy pb-[calc(4rem+env(safe-area-inset-bottom))] text-ivory md:pb-0">
      <div className="mx-auto w-full max-w-site px-4 pt-14 sm:px-6 md:pt-16 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1.35fr] lg:gap-10">
          {/* Brand */}
          <div className="md:col-span-2 lg:col-span-1">
            <Link href="/" className="font-heading text-3xl uppercase tracking-[0.3em] text-white">
              {SITE.name}
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/75">
              {SITE.tagline}. Sarees, lehengas and dupattas from India&apos;s finest weaving traditions, delivered
              across the country.
            </p>
            <ul className="mt-6 flex gap-3">
              {socials.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/30 transition-colors hover:border-ivory hover:bg-ivory hover:text-burgundy"
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 lg:contents">
            <div className="grid md:grid-cols-3 md:gap-10 lg:contents">
              <FooterColumn title="Shop">
                <LinkList links={footerLinks.shop} />
              </FooterColumn>
              <FooterColumn title="Customer Support">
                <LinkList links={footerLinks.support} />
              </FooterColumn>
              <FooterColumn title="Company">
                <LinkList links={footerLinks.company} />
              </FooterColumn>
            </div>
          </div>

          <div className="max-md:-mt-10 md:col-span-2 lg:col-span-1">
            <FooterColumn title="Contact">
              <ul className="space-y-3.5 text-sm text-ivory/75">
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
                  <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="hover:text-white">{SITE.phone}</a>
                </li>
                <li className="flex gap-3">
                  <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                    <path d="M3 21l1.65-4.9A8.5 8.5 0 1 1 8.1 19.4L3 21Z" strokeLinejoin="round" />
                    <path d="M9 9.5c.4 2 2.5 4.1 4.5 4.5l1.2-1.2-1.7-1-.8.6a3.5 3.5 0 0 1-1.6-1.6l.6-.8-1-1.7L9 9.5Z" strokeLinejoin="round" />
                  </svg>
                  <a href={whatsappLink("Hi! I have a question.")} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    WhatsApp us
                  </a>
                </li>
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
                  <a href={`mailto:${SITE.email}`} className="break-all hover:text-white">{SITE.email}</a>
                </li>
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
                  <span>{SITE.address}</span>
                </li>
              </ul>
            </FooterColumn>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-6 border-t border-ivory/15 py-7 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="mb-3 text-[11px] uppercase tracking-[0.22em] text-ivory/70">We accept (demo)</p>
            <ul className="flex flex-wrap gap-2">
              {payments.map(({ label, Icon }) => (
                <li
                  key={label}
                  className="flex items-center gap-1.5 rounded-sm border border-ivory/20 px-2.5 py-1.5 text-[11px] text-ivory/80"
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.5} /> {label}
                </li>
              ))}
            </ul>
          </div>
          <BackToTop />
        </div>

        <div className="border-t border-ivory/15 py-5 text-center text-xs text-ivory/70 md:text-left">
          © 2026 {SITE.name}. All rights reserved. This is a frontend demo — no real orders or payments are processed.
        </div>
      </div>
    </footer>
  );
}
