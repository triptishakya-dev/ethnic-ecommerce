"use client";

import { Check, Copy } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/common/container";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { Reveal } from "@/components/common/reveal";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/language-context";
import { promoImage } from "@/data/collections";

const CODE = "FESTIVE10";

export function PromotionalBanner() {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CODE);
    } catch {
      /* clipboard unavailable — still show the code visibly */
    }
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="py-4 sm:py-8">
      <Container>
        <Reveal>
          <div className="relative grid overflow-hidden bg-burgundy text-white md:grid-cols-2">
            <div className="relative z-10 flex flex-col justify-center px-6 py-12 sm:px-12 sm:py-16 lg:px-16">
              <p className="text-xs font-medium uppercase tracking-[0.32em] text-sage">Festive offer</p>
              <h2 className="mt-4 text-balance font-heading text-4xl leading-[1.1] sm:text-5xl">
                Celebrate with an extra <span className="italic text-sage">10% off</span>
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/80">
                Apply the code at checkout on any order — savings up to ₹3,000 on sarees, lehengas and dupattas.
              </p>

              <div className="mt-7 flex flex-wrap items-stretch gap-3">
                <div className="flex items-center border border-dashed border-white/50 bg-white/5 pl-5 pr-1.5">
                  <span className="font-mono text-lg font-semibold tracking-[0.2em]">{CODE}</span>
                  <button
                    type="button"
                    onClick={copy}
                    aria-label={copied ? "Coupon code copied" : "Copy coupon code"}
                    className="ml-4 flex h-11 items-center gap-1.5 px-3 text-xs uppercase tracking-wider text-sage transition-colors hover:text-white"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <Button asChild variant="brand-light" size="cta">
                  <Link href="/category/all">{t("common.shopNow")}</Link>
                </Button>
              </div>
              <p className="mt-4 text-xs text-white/70">Valid for a limited time. Demo code — works in the cart.</p>
            </div>

            <div className="relative min-h-[280px] md:min-h-full">
              <ImageWithFallback
                src={promoImage}
                alt="Model in a maroon velvet lehenga with gold embroidery"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover object-[50%_20%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-burgundy/60 via-transparent to-transparent md:bg-gradient-to-r md:from-burgundy md:via-burgundy/10 md:to-transparent" />
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
