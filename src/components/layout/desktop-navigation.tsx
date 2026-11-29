"use client";

import { AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/language-context";
import { navigation, navLabelKeys } from "@/data/navigation";
import { cn } from "@/lib/utils";
import { MegaMenu } from "./mega-menu";

export function DesktopNavigation({ className }: { className?: string }) {
  const { t } = useLanguage();
  const [openLabel, setOpenLabel] = useState<string | null>(null);
  const closeTimer = useRef<number | null>(null);

  const cancelClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const open = (label: string) => {
    cancelClose();
    setOpenLabel(label);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpenLabel(null), 140);
  };
  const closeNow = useCallback(() => {
    cancelClose();
    setOpenLabel(null);
  }, []);

  useEffect(() => {
    if (!openLabel) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeNow();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openLabel, closeNow]);

  const active = navigation.find((n) => n.label === openLabel && n.columns);

  return (
    <nav
      aria-label="Primary"
      className={cn("h-full min-w-0 items-stretch justify-center gap-4 xl:gap-7", className)}
      onMouseLeave={scheduleClose}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) closeNow();
      }}
    >
      {navigation.map((item) => {
        const hasMenu = Boolean(item.columns);
        const isOpen = openLabel === item.label;
        const labelKey = navLabelKeys[item.label];
        return (
          <Link
            key={item.label}
            href={item.href}
            aria-haspopup={hasMenu ? "true" : undefined}
            aria-expanded={hasMenu ? isOpen : undefined}
            onMouseEnter={() => (hasMenu ? open(item.label) : closeNow())}
            onFocus={() => (hasMenu ? open(item.label) : closeNow())}
            onClick={closeNow}
            className={cn(
              "relative flex items-center whitespace-nowrap text-[12px] font-medium uppercase tracking-[0.1em] text-ink transition-colors hover:text-burgundy",
              "after:absolute after:inset-x-0 after:bottom-5 after:h-px after:origin-left after:scale-x-0 after:bg-burgundy after:transition-transform after:duration-300 xl:text-[13px] xl:tracking-[0.12em]",
              (isOpen || undefined) && "text-burgundy after:scale-x-100",
              "hover:after:scale-x-100",
            )}
          >
            {labelKey ? t(labelKey) : item.label}
          </Link>
        );
      })}

      <AnimatePresence>
        {active && (
          <div onMouseEnter={cancelClose}>
            <MegaMenu key={active.label} item={active} onNavigate={closeNow} />
          </div>
        )}
      </AnimatePresence>
    </nav>
  );
}
