import type { CategorySlug } from "./product";

export interface Category {
  slug: CategorySlug | "new-arrivals";
  name: string;
  tagline: string;
  description: string;
  image: string;
}

export interface Collection {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
}

export interface OccasionInfo {
  slug: string;
  name: string;
  tagline: string;
  image: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface MegaMenuColumn {
  title: string;
  links: NavLink[];
}

export interface NavItem {
  label: string;
  href: string;
  /** Present when the item opens a mega menu. */
  columns?: MegaMenuColumn[];
  featured?: { title: string; href: string; image: string; cta: string };
}
