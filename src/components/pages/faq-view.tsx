"use client";

import { MessageCircle, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { faqGroups } from "@/data/faqs";
import { whatsappLink } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function FaqView() {
  const [group, setGroup] = useState<string>("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqGroups
      .filter((g) => group === "all" || g.id === group)
      .map((g) => ({
        ...g,
        items: g.items.filter((i) => !q || i.q.toLowerCase().includes(q) || i.a.toLowerCase().includes(q)),
      }))
      .filter((g) => g.items.length > 0);
  }, [group, query]);

  const chip = (active: boolean) =>
    cn(
      "shrink-0 rounded-full border px-4 py-2 text-sm transition-colors",
      active ? "border-burgundy bg-burgundy text-white" : "border-line bg-white text-ink/80 hover:border-burgundy",
    );

  return (
    <div className="mx-auto max-w-3xl">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-ink" strokeWidth={1.5} />
        <label htmlFor="faq-search" className="sr-only">
          Search questions
        </label>
        <input
          id="faq-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions…"
          className="h-12 w-full border border-line bg-white pl-12 pr-4 text-base outline-none focus:border-burgundy"
        />
      </div>

      <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-2 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Question categories">
        <button type="button" role="tab" aria-selected={group === "all"} className={chip(group === "all")} onClick={() => setGroup("all")}>
          All
        </button>
        {faqGroups.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={group === g.id}
            className={chip(group === g.id)}
            onClick={() => setGroup(g.id)}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div className="mt-10 space-y-12" aria-live="polite">
        {visible.length === 0 && (
          <p className="py-10 text-center text-muted-ink">No questions match “{query}”. Try fewer words, or ask us directly below.</p>
        )}
        {visible.map((g) => (
          <section key={g.id} aria-labelledby={`faq-${g.id}`}>
            <h2 id={`faq-${g.id}`} className="mb-2 font-heading text-2xl text-burgundy sm:text-3xl">
              {g.label}
            </h2>
            <Accordion type="single" collapsible className="border-t border-line">
              {g.items.map((item, i) => (
                <AccordionItem key={item.q} value={`${g.id}-${i}`} className="border-line">
                  <AccordionTrigger className="py-5 text-left font-sans text-[15px] font-medium text-ink hover:no-underline sm:text-base">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-[15px] leading-relaxed text-ink/80">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        ))}
      </div>

      <div className="mt-16 border border-line bg-ivory p-8 text-center sm:p-10">
        <h2 className="font-heading text-2xl text-burgundy sm:text-3xl">Still need help?</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-ink">Our team replies within a few hours, seven days a week.</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild variant="brand" size="cta">
            <Link href="/contact">Contact us</Link>
          </Button>
          <Button asChild variant="brand-outline" size="cta">
            <a href={whatsappLink("Hi! I have a question.")} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
