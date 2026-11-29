"use client";

import { Heart, Menu, Phone, Search, User } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useLanguage } from "@/context/language-context";
import { navigation, navLabelKeys } from "@/data/navigation";
import { SITE, whatsappLink } from "@/lib/constants";
import { LanguageSwitcher } from "./language-switcher";
import { openSearch } from "./search-dialog";

export function MobileNavigation() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const rowClass =
    "flex min-h-12 w-full items-center border-b border-line py-3 text-[15px] font-medium uppercase tracking-[0.1em] text-ink";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={t("nav.menu")}
          className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-ivory"
        >
          <Menu className="h-6 w-6" strokeWidth={1.5} />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="flex w-[88vw] max-w-sm flex-col gap-0 bg-canvas p-0">
        <SheetHeader className="border-b border-line px-5 py-4">
          <SheetTitle className="font-heading text-2xl uppercase tracking-[0.28em] text-burgundy">
            {SITE.name}
          </SheetTitle>
          <SheetDescription className="sr-only">Site navigation</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 pb-6">
          <button
            type="button"
            onClick={() => {
              close();
              window.setTimeout(openSearch, 150);
            }}
            className="my-4 flex h-12 w-full items-center justify-start gap-3 rounded-sm border border-line bg-white px-4 text-left text-sm text-muted-ink"
          >
            <Search className="h-[18px] w-[18px] shrink-0" strokeWidth={1.5} />
            <span className="truncate">{t("common.search.placeholder")}</span>
          </button>

          <nav aria-label="Mobile">
            <Accordion type="single" collapsible>
              {navigation.map((item) => {
                const label = navLabelKeys[item.label] ? t(navLabelKeys[item.label]) : item.label;
                if (!item.columns) {
                  return (
                    <Link key={item.label} href={item.href} onClick={close} className={rowClass}>
                      {label}
                    </Link>
                  );
                }
                return (
                  <AccordionItem key={item.label} value={item.label} className="border-line">
                    <AccordionTrigger className="min-h-12 py-3 font-sans text-[15px] font-medium uppercase tracking-[0.1em] hover:no-underline">
                      {label}
                    </AccordionTrigger>
                    <AccordionContent className="pb-4">
                      <Link
                        href={item.href}
                        onClick={close}
                        className="mb-4 inline-block text-sm font-medium text-burgundy underline underline-offset-4"
                      >
                        Shop all {item.label}
                      </Link>
                      <div className="space-y-5">
                        {item.columns.map((col) => (
                          <div key={col.title}>
                            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.22em] text-rose-dark">
                              {col.title}
                            </p>
                            <ul className="space-y-1">
                              {col.links.map((link) => (
                                <li key={link.label}>
                                  <Link
                                    href={link.href}
                                    onClick={close}
                                    className="block py-2 text-sm text-ink/80 hover:text-burgundy"
                                  >
                                    {link.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </nav>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link
              href="/wishlist"
              onClick={close}
              className="flex h-12 items-center justify-center gap-2 border border-line bg-white text-sm text-ink"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} /> {t("nav.wishlist")}
            </Link>
            <Link
              href="/account"
              onClick={close}
              className="flex h-12 items-center justify-center gap-2 border border-line bg-white text-sm text-ink"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.5} /> {t("nav.account")}
            </Link>
          </div>

          <ul className="mt-6 space-y-1 text-sm text-ink/80">
            <li><Link href="/track-order" onClick={close} className="block py-2 hover:text-burgundy">Track Order</Link></li>
            <li><Link href="/contact" onClick={close} className="block py-2 hover:text-burgundy">Contact Us</Link></li>
            <li><Link href="/faq" onClick={close} className="block py-2 hover:text-burgundy">FAQs</Link></li>
          </ul>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line bg-ivory px-5 py-3">
          <LanguageSwitcher className="-ml-2.5" />
          <a
            href={whatsappLink("Hi! I'd like some help choosing an outfit.")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm font-medium text-burgundy"
          >
            <Phone className="h-4 w-4" strokeWidth={1.6} /> WhatsApp us
          </a>
        </div>
      </SheetContent>
    </Sheet>
  );
}
