import type { NavItem } from "@/types/category";
import { portrait } from "./images";

export const navigation: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Sarees",
    href: "/category/sarees",
    columns: [
      {
        title: "By Fabric",
        links: [
          { label: "Silk Sarees", href: "/category/sarees?fabric=Banarasi+Silk&fabric=Kanjivaram+Silk&fabric=Art+Silk&fabric=Paithani+Silk" },
          { label: "Organza Sarees", href: "/category/sarees?fabric=Organza" },
          { label: "Georgette Sarees", href: "/category/sarees?fabric=Georgette" },
          { label: "Chanderi & Kota", href: "/category/sarees?fabric=Chanderi&fabric=Kota+Doria" },
        ],
      },
      {
        title: "By Occasion",
        links: [
          { label: "Wedding Sarees", href: "/category/sarees?occasion=wedding" },
          { label: "Festive Sarees", href: "/category/sarees?occasion=festive" },
          { label: "Party Sarees", href: "/category/sarees?occasion=party" },
          { label: "Everyday Sarees", href: "/category/sarees?occasion=everyday" },
        ],
      },
      {
        title: "Shop By",
        links: [
          { label: "All Sarees", href: "/category/sarees" },
          { label: "Under ₹2,999", href: "/category/sarees?maxPrice=2999" },
          { label: "Best Sellers", href: "/category/sarees?sort=best-sellers" },
          { label: "New In", href: "/category/new-arrivals" },
        ],
      },
    ],
    featured: { title: "Gulab Banarasi", href: "/products/gulab-banarasi-silk-saree", image: portrait("pinkOrangeSari", 500), cta: "Shop the saree" },
  },
  {
    label: "Lehengas",
    href: "/category/lehengas",
    columns: [
      {
        title: "By Occasion",
        links: [
          { label: "Bridal Lehengas", href: "/category/lehengas?occasion=bridal" },
          { label: "Wedding Guest", href: "/category/lehengas?occasion=wedding" },
          { label: "Festive Lehengas", href: "/category/lehengas?occasion=festive" },
          { label: "Party Lehengas", href: "/category/lehengas?occasion=party" },
        ],
      },
      {
        title: "Shop By",
        links: [
          { label: "All Lehengas", href: "/category/lehengas" },
          { label: "Under ₹14,999", href: "/category/lehengas?maxPrice=14999" },
          { label: "Best Sellers", href: "/category/lehengas?sort=best-sellers" },
          { label: "New In", href: "/category/new-arrivals" },
        ],
      },
    ],
    featured: { title: "Royal Crimson Bridal", href: "/products/royal-crimson-bridal-lehenga", image: portrait("brideRedVeil", 500), cta: "Shop the lehenga" },
  },
  {
    label: "Dupattas",
    href: "/category/dupattas",
    columns: [
      {
        title: "By Craft",
        links: [
          { label: "Chikankari", href: "/category/dupattas?fabric=Georgette" },
          { label: "Bandhani", href: "/category/dupattas?fabric=Gajji+Silk" },
          { label: "Chanderi", href: "/category/dupattas?fabric=Chanderi" },
          { label: "Phulkari", href: "/category/dupattas?fabric=Cotton" },
        ],
      },
      {
        title: "Shop By",
        links: [
          { label: "All Dupattas", href: "/category/dupattas" },
          { label: "Under ₹1,999", href: "/category/dupattas?maxPrice=1999" },
          { label: "Best Sellers", href: "/category/dupattas?sort=best-sellers" },
        ],
      },
    ],
    featured: { title: "Indigo Chanderi", href: "/products/indigo-chanderi-dupatta", image: portrait("blueShawl", 500), cta: "Shop the dupatta" },
  },
  { label: "New Arrivals", href: "/category/new-arrivals" },
  {
    label: "Collections",
    href: "/collections/silk-edit",
    columns: [
      {
        title: "Curated Edits",
        links: [
          { label: "The Silk Edit", href: "/collections/silk-edit" },
          { label: "Pastel Dreams", href: "/collections/pastel-dreams" },
          { label: "Royal Bridal Collection", href: "/collections/royal-bridal" },
          { label: "Festive Glamour", href: "/collections/festive-glamour" },
          { label: "Under ₹2,999", href: "/collections/under-2999" },
        ],
      },
    ],
    featured: { title: "Royal Bridal Collection", href: "/collections/royal-bridal", image: portrait("redGoldBridal2", 500), cta: "Explore" },
  },
  { label: "Wholesale", href: "/wholesale" },
];

export const footerLinks = {
  shop: [
    { label: "Sarees", href: "/category/sarees" },
    { label: "Lehengas", href: "/category/lehengas" },
    { label: "Dupattas", href: "/category/dupattas" },
    { label: "New Arrivals", href: "/category/new-arrivals" },
    { label: "Wholesale", href: "/wholesale" },
  ],
  support: [
    { label: "Contact", href: "/contact" },
    { label: "FAQs", href: "/faq" },
    { label: "Track Order", href: "/track-order" },
    { label: "Shipping Policy", href: "/shipping-policy" },
    { label: "Return Policy", href: "/return-policy" },
  ],
  company: [
    { label: "About Us", href: "/about" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms" },
  ],
};

import type { TranslationKey } from "./translations";

/** Top-level nav labels that have a translation. Others fall back to the English label. */
export const navLabelKeys: Record<string, TranslationKey> = {
  Home: "nav.home",
  Sarees: "nav.sarees",
  Lehengas: "nav.lehengas",
  Dupattas: "nav.dupattas",
  "New Arrivals": "nav.newArrivals",
  Collections: "nav.collections",
  Wholesale: "nav.wholesale",
};
