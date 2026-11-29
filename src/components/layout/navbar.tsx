"use client";

import { Heart, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useLanguage } from "@/context/language-context";
import { useCart } from "@/hooks/use-cart";
import { useScrolled } from "@/hooks/use-scrolled";
import { useWishlist } from "@/hooks/use-wishlist";
import { SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { DesktopNavigation } from "./desktop-navigation";
import { LanguageSwitcher } from "./language-switcher";
import { MobileNavigation } from "./mobile-navigation";
import { SearchDialog, SearchTrigger } from "./search-dialog";

const iconButton =
  "relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ivory hover:text-burgundy";

function Badge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-burgundy px-1 text-[10px] font-semibold leading-none text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

function NavIcon({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <Link href={href} aria-label={label} className={iconButton}>
      {children}
    </Link>
  );
}

export function Navbar() {
  const { t } = useLanguage();
  const scrolled = useScrolled(8);
  const cart = useCart();
  const wishlist = useWishlist();

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b border-line bg-canvas/95 backdrop-blur supports-[backdrop-filter]:bg-canvas/85 transition-shadow duration-300",
        scrolled && "shadow-[0_10px_30px_-18px_rgba(41,37,38,0.35)]",
      )}
    >
      <div className="mx-auto grid h-16 w-full max-w-site grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 sm:px-6 xl:h-20 xl:grid-cols-[auto_1fr_auto] xl:gap-6 xl:px-8">
        {/* Mobile: hamburger */}
        <div className="flex items-center xl:hidden">
          <MobileNavigation />
        </div>

        {/* Logo */}
        <Link href="/" aria-label={`${SITE.name} — home`} className="hit-area flex flex-col items-center whitespace-nowrap leading-none xl:items-start">
          <span className="font-heading text-[22px] uppercase tracking-[0.3em] text-burgundy sm:text-2xl">
            {SITE.name}
          </span>
          <span className="mt-1 hidden text-[9px] uppercase tracking-[0.3em] text-muted-ink xl:block">
            Ethnic Boutique
          </span>
        </Link>

        {/* Desktop navigation */}
        <DesktopNavigation className="hidden xl:flex" />

        {/* Actions */}
        <div className="flex items-center justify-end gap-0.5 sm:gap-1">
          <SearchTrigger className={iconButton} />
          <LanguageSwitcher className="hidden md:flex" />
          <span className="hidden md:block">
            <NavIcon href="/account" label={t("nav.account")}>
              <User className="h-[19px] w-[19px]" strokeWidth={1.5} />
            </NavIcon>
          </span>
          <span className="hidden md:block">
            <NavIcon href="/wishlist" label={`${t("nav.wishlist")}${wishlist.hydrated ? ` (${wishlist.count})` : ""}`}>
              <Heart className="h-[19px] w-[19px]" strokeWidth={1.5} />
              {wishlist.hydrated && <Badge count={wishlist.count} />}
            </NavIcon>
          </span>
          <NavIcon href="/cart" label={`${t("nav.cart")}${cart.hydrated ? ` (${cart.itemCount})` : ""}`}>
            <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.5} />
            {cart.hydrated && <Badge count={cart.itemCount} />}
          </NavIcon>
        </div>
      </div>

      <SearchDialog />
    </header>
  );
}
