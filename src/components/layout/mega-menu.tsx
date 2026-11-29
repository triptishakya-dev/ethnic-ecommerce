"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import type { NavItem } from "@/types/category";

interface MegaMenuProps {
  item: NavItem;
  onNavigate: () => void;
}

export function MegaMenu({ item, onNavigate }: MegaMenuProps) {
  if (!item.columns) return null;

  return (
    <motion.div
      role="region"
      aria-label={`${item.label} menu`}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="absolute inset-x-0 top-full border-t border-line bg-canvas shadow-[0_24px_40px_-24px_rgba(41,37,38,0.25)]"
    >
      <div className="mx-auto grid w-full max-w-site grid-cols-12 gap-8 px-6 py-9 lg:px-8">
        <div
          className="col-span-8 grid gap-8"
          style={{ gridTemplateColumns: `repeat(${item.columns.length}, minmax(0, 1fr))` }}
        >
          {item.columns.map((col) => (
            <div key={col.title}>
              <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-rose-dark">{col.title}</p>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      onClick={onNavigate}
                      className="text-sm text-ink/80 transition-colors hover:text-burgundy"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {item.featured && (
          <Link
            href={item.featured.href}
            onClick={onNavigate}
            className="group relative col-span-4 block overflow-hidden rounded-sm bg-ivory"
          >
            <div className="relative aspect-[16/10] w-full">
              <ImageWithFallback
                src={item.featured.image}
                alt={item.featured.title}
                fill
                sizes="360px"
                className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-burgundy/70 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="font-heading text-xl">{item.featured.title}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] opacity-90">{item.featured.cta} →</p>
              </div>
            </div>
          </Link>
        )}
      </div>
    </motion.div>
  );
}
