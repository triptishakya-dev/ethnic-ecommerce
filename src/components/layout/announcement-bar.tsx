"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { announcements } from "@/data/offers";

export function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % announcements.length), 4500);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <div
      className="relative bg-burgundy text-ivory"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mx-auto flex h-11 w-full sm:h-9 max-w-site items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="relative h-full flex-1 overflow-hidden text-center" aria-live="polite" aria-atomic="true">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={index}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="absolute inset-0 flex items-center justify-center text-balance px-1 text-[10px] font-medium uppercase leading-snug tracking-[0.1em] sm:text-xs sm:tracking-[0.14em]"
            >
              {announcements[index]}
            </motion.p>
          </AnimatePresence>
        </div>
        <nav aria-label="Quick links" className="absolute right-6 hidden items-center gap-5 text-[11px] uppercase tracking-[0.14em] text-ivory/80 lg:flex lg:right-8">
          <Link href="/track-order" className="transition-colors hover:text-white">Track Order</Link>
          <Link href="/contact" className="transition-colors hover:text-white">Contact</Link>
        </nav>
      </div>
    </div>
  );
}
