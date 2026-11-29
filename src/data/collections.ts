import type { Collection, OccasionInfo } from "@/types/category";
import { landscape, portrait, square } from "./images";

export const collections: Collection[] = [
  {
    slug: "silk-edit",
    name: "The Silk Edit",
    tagline: "Heirloom weaves",
    description:
      "Banarasi, Kanjivaram, Paithani and Chanderi — silks woven to be treasured and handed down.",
    image: portrait("greenSari", 900),
  },
  {
    slug: "pastel-dreams",
    name: "Pastel Dreams",
    tagline: "Soft, luminous, modern",
    description:
      "Blush, ivory and powder tones in featherlight fabrics for day weddings, sangeet and spring celebrations.",
    image: portrait("pinkEmbroideredLehenga", 900),
  },
  {
    slug: "royal-bridal",
    name: "Royal Bridal Collection",
    tagline: "For the day you'll remember",
    description:
      "Heavily embroidered lehengas and ceremonial silks, designed for brides who want to feel regal.",
    image: portrait("brideRedVeil", 900),
  },
  {
    slug: "festive-glamour",
    name: "Festive Glamour",
    tagline: "Diwali, Eid, Navratri and beyond",
    description:
      "Statement pieces in jewel tones with zari, gota and sequin work for every festive night.",
    image: portrait("yellowMaroon", 900),
  },
  {
    slug: "under-2999",
    name: "Under ₹2,999",
    tagline: "Beautiful, within reach",
    description:
      "Gorgeous sarees and dupattas, each under ₹2,999 — thoughtful pieces without the premium price tag.",
    image: portrait("greyDupatta", 900),
  },
];

export function getCollection(slug: string): Collection | undefined {
  return collections.find((c) => c.slug === slug);
}

export const occasions: OccasionInfo[] = [
  { slug: "wedding", name: "Wedding Wear", tagline: "Be the guest everyone asks about", image: portrait("redGoldBridal2", 900) },
  { slug: "festive", name: "Festive Wear", tagline: "Colour for every celebration", image: portrait("yellowMaroon", 900) },
  { slug: "party", name: "Party Wear", tagline: "Evenings, redefined", image: portrait("blackWhiteSaree", 900) },
  { slug: "bridal", name: "Bridal Collection", tagline: "Your forever look", image: portrait("brideRedVeil", 900) },
  { slug: "traditional", name: "Traditional Wear", tagline: "Weaves with a story", image: portrait("greenSari", 900) },
  { slug: "everyday", name: "Everyday Elegance", tagline: "Effortless, all day", image: portrait("whiteSariNecklace", 900) },
];

export const promoImage = landscape("maroonLehenga", 1400);
export const wholesaleImage = landscape("ornateGowns", 1200);
export const aboutImage = landscape("goldFloralSari", 1400);

/** Six frames for the Instagram gallery. */
export const instagramPosts = [
  { id: "ig-1", image: square("pinkOrangeSari"), likes: 1243, caption: "Gulab Banarasi, in full bloom 🌸" },
  { id: "ig-2", image: square("brideRedVeil"), likes: 2310, caption: "Bridal red, always." },
  { id: "ig-3", image: square("greenSari"), likes: 987, caption: "Emerald afternoons" },
  { id: "ig-4", image: square("blueScarf"), likes: 654, caption: "Styling the Indigo Chanderi" },
  { id: "ig-5", image: square("yellowMaroon"), likes: 1502, caption: "Haldi-ready ✨" },
  { id: "ig-6", image: square("maroonLehenga"), likes: 1876, caption: "Velvet nights" },
];
