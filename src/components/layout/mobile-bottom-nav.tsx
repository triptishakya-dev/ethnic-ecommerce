"use client";

import { Heart, House, LayoutGrid, Search, User, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useHydrated } from "@/hooks/use-hydrated";
import { useWishlist } from "@/hooks/use-wishlist";
import { cn } from "@/lib/utils";
import { openSearch } from "./search-dialog";

const itemClass =
  "relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium uppercase tracking-wider transition-colors";

function NavLink({
  href,
  label,
  Icon,
  active,
  badge,
}: {
  href: string;
  label: string;
  Icon: LucideIcon;
  active: boolean;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(itemClass, active ? "text-burgundy" : "text-muted-ink")}
    >
      <span className="relative">
        <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 1.9 : 1.5} />
        {badge ? (
          <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-burgundy px-1 text-[9px] font-semibold text-white">
            {badge}
          </span>
        ) : null}
      </span>
      {label}
    </Link>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const wishlist = useWishlist();
  const hydrated = useHydrated();

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-canvas/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <NavLink href="/" label="Home" Icon={House} active={pathname === "/"} />
      <NavLink href="/category/sarees" label="Shop" Icon={LayoutGrid} active={pathname.startsWith("/category") || pathname.startsWith("/collections")} />
      <button type="button" onClick={openSearch} className={cn(itemClass, "text-muted-ink")}>
        <Search className="h-[22px] w-[22px]" strokeWidth={1.5} />
        Search
      </button>
      <NavLink href="/wishlist" label="Wishlist" Icon={Heart} active={pathname === "/wishlist"} badge={hydrated ? wishlist.count : 0} />
      <NavLink href="/account" label="Account" Icon={User} active={pathname === "/account"} />
    </nav>
  );
}
