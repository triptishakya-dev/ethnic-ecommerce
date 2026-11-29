import { portrait } from "@/data/images";
import { createDemoCollection } from "@/lib/admin/demo-storage";
import type { AdminCollection } from "@/types/admin/catalog";

/** Collection metadata. Membership lives on each product's `collections` list. */
export const collectionSeed: AdminCollection[] = [
  {
    id: "festive-collection",
    name: "Festive Collection",
    slug: "festive-collection",
    description: "Statement pieces in jewel tones for Diwali, Navratri and every festive night.",
    image: portrait("yellowMaroon", 700),
    featured: true,
    active: true,
    order: 1,
  },
  {
    id: "bridal-collection",
    name: "Bridal Collection",
    slug: "bridal-collection",
    description: "Heavily embroidered lehengas and ceremonial silks for the big day.",
    image: portrait("brideRedVeil", 700),
    featured: true,
    active: true,
    order: 2,
  },
  {
    id: "silk-collection",
    name: "Silk Collection",
    slug: "silk-collection",
    description: "Banarasi, Kanjivaram, Paithani and Chanderi — woven to be treasured.",
    image: portrait("greenSari", 700),
    featured: true,
    active: true,
    order: 3,
  },
  {
    id: "pastel-collection",
    name: "Pastel Collection",
    slug: "pastel-collection",
    description: "Blush, ivory and lavender tones in featherlight fabrics.",
    image: portrait("pinkEmbroideredLehenga", 700),
    featured: true,
    active: true,
    order: 4,
  },
  {
    id: "wedding-collection",
    name: "Wedding Collection",
    slug: "wedding-collection",
    description: "Outfits for guests, family and the wedding party.",
    image: portrait("redGoldBridal2", 700),
    featured: false,
    active: true,
    order: 5,
  },
  {
    id: "under-2999",
    name: "Under ₹2,999",
    slug: "under-2999",
    description: "Beautiful sarees and dupattas, each under ₹2,999.",
    image: portrait("greyDupatta", 700),
    featured: true,
    active: true,
    order: 6,
  },
  {
    id: "new-arrivals",
    name: "New Arrivals Edit",
    slug: "new-arrivals-edit",
    description: "Fresh drapes and lehengas, added this season.",
    image: portrait("lavenderGardenLehenga", 700),
    featured: false,
    active: true,
    order: 7,
  },
  {
    id: "wholesale-bestsellers",
    name: "Wholesale Bestsellers",
    slug: "wholesale-bestsellers",
    description: "The designs resellers reorder the most.",
    image: portrait("blueShawl", 700),
    featured: false,
    active: false,
    order: 8,
  },
];

export const collectionsDemo = createDemoCollection<AdminCollection>("collections", collectionSeed);
