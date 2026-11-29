/** Brand and site configuration. Placeholders — replace before launch. */
export const SITE = {
  name: "Demo",
  tagline: "Indian ethnic wear, curated with love",
  phone: "+91 98765 43210",
  email: "hello@demo.example",
  address: "12, Heritage Lane, Chandni Chowk, New Delhi 110006, India",
  instagramHandle: "@demo.ethnic",
  instagramUrl: "https://instagram.com/",
  facebookUrl: "https://facebook.com/",
  pinterestUrl: "https://pinterest.com/",
  youtubeUrl: "https://youtube.com/",
} as const;

/** Configurable placeholder WhatsApp number (digits only, with country code). */
export const WHATSAPP_NUMBER = "919876543210";

export function whatsappLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const FREE_SHIPPING_THRESHOLD = 2999;
export const SHIPPING_FEE = 149;

export const STORAGE_KEYS = {
  cart: "amagi.cart.v1",
  wishlist: "amagi.wishlist.v1",
  coupon: "amagi.coupon.v1",
  language: "amagi.language.v1",
} as const;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "best-sellers", label: "Best Sellers" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export const PRICE_BANDS = [
  { slug: "under-1999", label: "Under ₹1,999", max: 1999 },
  { slug: "under-2999", label: "Under ₹2,999", max: 2999 },
  { slug: "under-4999", label: "Under ₹4,999", max: 4999 },
  { slug: "premium", label: "Premium Collection", min: 5000 },
] as const;
