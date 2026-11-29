"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/language-context";
import { portrait } from "@/data/images";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { formatPrice } from "@/lib/format-price";

const MAIN = portrait("brideRedVeil", 1200);
const INSET = portrait("greenSari", 700);

export function HeroSection() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();

  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section className="relative overflow-hidden bg-ivory">
      <div className="mx-auto grid w-full max-w-site items-center gap-8 px-4 pb-12 pt-6 sm:px-6 lg:min-h-[calc(100svh-7.5rem)] lg:max-h-[820px] lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-10">
        {/* Image column */}
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto h-[min(68svh,520px)] w-full max-w-md lg:order-2 lg:col-span-7 lg:h-full lg:max-h-[680px] lg:max-w-none"
        >
          <div className="absolute inset-y-0 right-0 w-[78%] overflow-hidden rounded-t-[999px] bg-sage/50 sm:w-[72%] lg:w-[68%]">
            <ImageWithFallback
              src={MAIN}
              alt="Bride in a crimson and gold embroidered lehenga with a matching veil"
              fill
              priority
              sizes="(min-width: 1024px) 40vw, 80vw"
              className="object-cover object-[50%_18%]"
            />
          </div>
          {/* decorative arch outline */}
          <div
            aria-hidden
            className="absolute inset-y-4 right-4 hidden w-[68%] rounded-t-[999px] border border-burgundy/25 lg:block"
          />
          <div className="absolute bottom-6 left-0 aspect-[3/4] w-[34%] overflow-hidden rounded-t-[999px] border-[5px] border-ivory bg-sage/50 shadow-xl sm:bottom-10">
            <ImageWithFallback
              src={INSET}
              alt="Emerald Kanjivaram silk saree detail"
              fill
              sizes="(min-width: 1024px) 14vw, 30vw"
              className="object-cover object-[50%_25%]"
            />
          </div>
        </motion.div>

        {/* Text column */}
        <div className="text-center lg:order-1 lg:col-span-5 lg:text-left">
          <motion.p {...fade(0.15)} className="mb-4 text-xs font-medium uppercase tracking-[0.32em] text-rose-dark">
            {t("hero.eyebrow")}
          </motion.p>
          <motion.h1
            {...fade(0.28)}
            className="text-balance font-heading text-[2.5rem] leading-[1.08] text-burgundy sm:text-5xl lg:text-[3.6rem]"
          >
            {t("hero.title")}
          </motion.h1>
          <motion.p
            {...fade(0.42)}
            className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-muted-ink sm:text-base lg:mx-0"
          >
            {t("hero.body")}
          </motion.p>
          <motion.div {...fade(0.56)} className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Button asChild variant="brand" size="cta">
              <Link href="/category/sarees">{t("hero.shopSarees")}</Link>
            </Button>
            <Button asChild variant="brand-outline" size="cta">
              <Link href="/category/lehengas">{t("hero.shopLehengas")}</Link>
            </Button>
          </motion.div>
          <motion.ul
            {...fade(0.7)}
            className="mt-9 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-muted-ink lg:justify-start"
          >
            <li>Free shipping above {formatPrice(FREE_SHIPPING_THRESHOLD)}</li>
            <li aria-hidden>·</li>
            <li>7-day easy returns</li>
            <li aria-hidden>·</li>
            <li>Authentic handloom</li>
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
