import { products as storefront } from "@/data/products";
import { detail, portrait, type PhotoKey } from "@/data/images";
import { createRng } from "@/lib/admin/seed";
import { createDemoCollection } from "@/lib/admin/demo-storage";
import type { AdminProduct, MeasurementField } from "@/types/admin/product";

/* The admin catalogue starts from the storefront products and adds a few admin-only ones. */

const COLLECTION_MAP: Record<string, string> = {
  "silk-edit": "silk-collection",
  "pastel-dreams": "pastel-collection",
  "royal-bridal": "bridal-collection",
  "festive-glamour": "festive-collection",
  "under-2999": "under-2999",
};

function subcategoryFor(p: (typeof storefront)[number]): string {
  if (p.category === "sarees") {
    if (p.fabric === "Banarasi Silk") return "Banarasi Sarees";
    if (/Silk/.test(p.fabric)) return "Silk Sarees";
    if (/Chanderi|Kota|Cotton/.test(p.fabric)) return "Cotton Sarees";
    return "Designer Sarees";
  }
  if (p.category === "lehengas") {
    if (p.occasions.includes("bridal")) return "Bridal Lehengas";
    if (p.occasions.includes("wedding")) return "Wedding Lehengas";
    return "Festive Lehengas";
  }
  if (/Gajji|Cotton/.test(p.fabric)) return "Traditional Dupattas";
  return "Embroidered Dupattas";
}

function gstFor(price: number): number {
  return price <= 2500 ? 5 : 18;
}

const round10 = (n: number) => Math.round(n / 10) * 10;

const rng = createRng(7421);

// Hand-set stock so the dashboard and inventory screens always have realistic alerts.
const STOCK_OVERRIDES: Record<string, number> = {
  "gulab-banarasi-silk-saree": 42,
  "emerald-kanjivaram-silk-saree": 6,
  "midnight-chanderi-saree": 28,
  "ruby-paithani-silk-saree": 3,
  "royal-crimson-bridal-lehenga": 2,
  "maroon-velvet-bridal-lehenga": 4,
  "zardozi-wedding-lehenga": 9,
  "crimson-zari-silk-dupatta": 0,
  "charcoal-chikankari-dupatta": 5,
  "marigold-sunset-kota-doria-saree": 63,
};

const fromStorefront: AdminProduct[] = storefront.map((p, i) => {
  const hasStock = STOCK_OVERRIDES[p.slug];
  const stock = hasStock ?? rng.int(11, 58);
  const extra = (label: string, fallback: string) => p.specifications.find((s) => s.label === label)?.value ?? fallback;
  return {
    id: `PRD-${1001 + i}`,
    sku: p.sku,
    name: p.name,
    slug: p.slug,
    category: p.category,
    subcategory: subcategoryFor(p),
    collections: [
      ...new Set([
        ...p.collections.map((c) => COLLECTION_MAP[c] ?? c),
        ...(p.occasions.includes("wedding") || p.occasions.includes("bridal") ? ["wedding-collection"] : []),
        ...(p.isNewArrival ? ["new-arrivals"] : []),
      ]),
    ],
    shortDescription: p.description.split(". ")[0].replace(/\.$/, "") + ".",
    description: p.description,
    tags: [p.fabric.toLowerCase(), ...p.occasions, p.category],
    mrp: p.mrp,
    price: p.price,
    wholesalePrice: round10(p.price * (p.category === "lehengas" ? 0.78 : 0.72)),
    wholesaleMinQty: p.category === "lehengas" ? 5 : 10,
    gstRate: gstFor(p.price),
    stock,
    lowStockThreshold: p.category === "lehengas" ? 3 : 5,
    allowBackorders: false,
    fabric: p.fabric,
    colour: p.colour,
    pattern: extra("Print", extra("Weave", extra("Work", "Solid"))),
    occasions: p.occasions.map((o) => o.charAt(0).toUpperCase() + o.slice(1)),
    workType: extra("Work", extra("Weave", "Handloom")),
    care: extra("Care", "Dry clean only"),
    origin: extra("Origin", "India"),
    measurements: p.measurements.map((m) => ({ label: m.label, value: m.value })),
    images: p.images,
    videoUrl: undefined,
    active: p.slug !== "kota-doria-cotton-saree",
    isNewArrival: p.isNewArrival,
    isBestSeller: p.isBestSeller,
    isFeatured: p.isBestSeller && i % 2 === 0,
    createdAt: p.createdAt,
    unitsSold: p.isBestSeller ? rng.int(180, 320) : rng.int(28, 150),
  };
});

/* ---------------------------- admin-only additions --------------------------- */

const saree = (len = "5.5 metres (216 in)", blouse = "0.8 metre (unstitched)"): MeasurementField[] => [
  { label: "Saree length", value: len },
  { label: "Saree width", value: "1.1 metres (44 in)" },
  { label: "Blouse piece length", value: blouse },
  { label: "Blouse included", value: "Yes" },
];
const lehenga = (len: string, extra: MeasurementField[] = []): MeasurementField[] => [
  { label: "Waist", value: "Up to 36 in (adjustable)" },
  { label: "Hip", value: "Up to 46 in" },
  { label: "Lehenga length", value: len },
  { label: "Blouse length", value: "1 metre (unstitched)" },
  { label: "Dupatta length", value: "2.5 metres" },
  ...extra,
];
const dupatta = (len = "2.5 metres (98 in)", width = "1 metre (40 in)"): MeasurementField[] => [
  { label: "Dupatta length", value: len },
  { label: "Dupatta width", value: width },
  { label: "Fabric", value: "Net with embroidery" },
];

interface Extra {
  n: number;
  sku: string;
  name: string;
  slug: string;
  category: AdminProduct["category"];
  subcategory: string;
  hero: PhotoKey;
  mrp: number;
  price: number;
  stock: number;
  fabric: string;
  colour: string;
  occasions: string[];
  work: string;
  measurements: MeasurementField[];
  collections: string[];
  description: string;
  createdAt: string;
  isNew?: boolean;
  best?: boolean;
  sold: number;
}

const extras: Extra[] = [
  {
    n: 20,
    sku: "AM-LH-1020",
    name: "Mustard Gold Festive Lehenga Set",
    slug: "mustard-gold-festive-lehenga-set",
    category: "lehengas",
    subcategory: "Festive Lehengas",
    hero: "yellowSkirtLehenga",
    mrp: 13499,
    price: 9499,
    stock: 14,
    fabric: "Silk Blend",
    colour: "Mustard Yellow",
    occasions: ["Festive", "Wedding"],
    work: "Mirror & thread work",
    measurements: lehenga("40 in"),
    collections: ["festive-collection", "new-arrivals"],
    description:
      "A sunny mustard lehenga with a flared silk-blend skirt and a silver-toned crop blouse piece. Made for haldi, mehendi and Diwali evenings.",
    createdAt: "2026-11-27",
    isNew: true,
    sold: 31,
  },
  {
    n: 21,
    sku: "AM-LH-1021",
    name: "Lavender Bloom Organza Lehenga",
    slug: "lavender-bloom-organza-lehenga",
    category: "lehengas",
    subcategory: "Wedding Lehengas",
    hero: "lavenderGardenLehenga",
    mrp: 26999,
    price: 18999,
    stock: 8,
    fabric: "Organza",
    colour: "Lavender",
    occasions: ["Wedding", "Party"],
    work: "Thread & sequin embroidery",
    measurements: lehenga("42 in", [{ label: "Custom size details", value: "Stitching available on request (10 days)" }]),
    collections: ["pastel-collection", "wedding-collection", "new-arrivals"],
    description:
      "A dreamy lavender organza lehenga with scattered floral embroidery and a graceful, voluminous flare — a pastel favourite for day weddings.",
    createdAt: "2026-11-27",
    isNew: true,
    best: true,
    sold: 22,
  },
  {
    n: 22,
    sku: "AM-LH-1022",
    name: "Teal Emerald Flare Lehenga",
    slug: "teal-emerald-flare-lehenga",
    category: "lehengas",
    subcategory: "Festive Lehengas",
    hero: "greenBenchLehenga",
    mrp: 20499,
    price: 14499,
    stock: 6,
    fabric: "Silk Net",
    colour: "Teal Green",
    occasions: ["Festive", "Party"],
    work: "Zari border",
    measurements: lehenga("41 in"),
    collections: ["festive-collection"],
    description: "A jewel-toned teal lehenga with a heavy zari border and a fluid, full-circle flare.",
    createdAt: "2026-11-14",
    sold: 17,
  },
  {
    n: 23,
    sku: "AM-SR-1023",
    name: "Scarlet Palace Silk Saree",
    slug: "scarlet-palace-silk-saree",
    category: "sarees",
    subcategory: "Silk Sarees",
    hero: "redBenchSaree",
    mrp: 8299,
    price: 5799,
    stock: 4,
    fabric: "Art Silk",
    colour: "Scarlet Red",
    occasions: ["Festive", "Wedding", "Traditional"],
    work: "Contrast woven border",
    measurements: saree("6 metres (236 in)", "0.9 metre (unstitched)"),
    collections: ["silk-collection", "festive-collection"],
    description: "A rich scarlet silk saree with a contrast woven border and a flowing pallu, draped for palace-worthy occasions.",
    createdAt: "2026-11-05",
    best: true,
    sold: 96,
  },
  {
    n: 24,
    sku: "AM-DP-1024",
    name: "Ivory Chikankari Net Dupatta",
    slug: "ivory-chikankari-net-dupatta",
    category: "dupattas",
    subcategory: "Embroidered Dupattas",
    hero: "whiteFenceDupatta",
    mrp: 2699,
    price: 1899,
    stock: 37,
    fabric: "Net",
    colour: "Ivory",
    occasions: ["Wedding", "Party"],
    work: "Chikankari embroidery",
    measurements: dupatta(),
    collections: ["pastel-collection", "under-2999"],
    description: "A sheer ivory net dupatta with delicate chikankari motifs and scalloped edges.",
    createdAt: "2026-10-22",
    sold: 64,
  },
  {
    n: 25,
    sku: "AM-DP-1025",
    name: "Champagne Gold Net Dupatta",
    slug: "champagne-gold-net-dupatta",
    category: "dupattas",
    subcategory: "Embroidered Dupattas",
    hero: "beigeGoldSet",
    mrp: 3199,
    price: 2199,
    stock: 3,
    fabric: "Net",
    colour: "Champagne Gold",
    occasions: ["Wedding", "Festive"],
    work: "Gold zari embroidery",
    measurements: dupatta("2.7 metres (106 in)", "1.1 metres (43 in)"),
    collections: ["wedding-collection", "under-2999"],
    description: "A champagne net dupatta with gold zari embroidery that lifts a plain suit or lehenga.",
    createdAt: "2026-10-02",
    sold: 41,
  },
];

const fromExtras: AdminProduct[] = extras.map((e) => ({
  id: `PRD-${1000 + e.n}`,
  sku: e.sku,
  name: e.name,
  slug: e.slug,
  category: e.category,
  subcategory: e.subcategory,
  collections: e.collections,
  shortDescription: e.description.split(". ")[0].replace(/\.$/, "") + ".",
  description: e.description,
  tags: [e.fabric.toLowerCase(), ...e.occasions.map((o) => o.toLowerCase()), e.category],
  mrp: e.mrp,
  price: e.price,
  wholesalePrice: round10(e.price * (e.category === "lehengas" ? 0.78 : 0.72)),
  wholesaleMinQty: e.category === "lehengas" ? 5 : 10,
  gstRate: gstFor(e.price),
  stock: e.stock,
  lowStockThreshold: e.category === "lehengas" ? 3 : 5,
  allowBackorders: false,
  fabric: e.fabric,
  colour: e.colour,
  pattern: "Embroidered",
  occasions: e.occasions,
  workType: e.work,
  care: "Dry clean only",
  origin: "India",
  measurements: e.measurements,
  images: [portrait(e.hero), detail(e.hero)],
  active: true,
  isNewArrival: Boolean(e.isNew),
  isBestSeller: Boolean(e.best),
  isFeatured: false,
  createdAt: e.createdAt,
  unitsSold: e.sold,
}));

export const adminProductSeed: AdminProduct[] = [...fromStorefront, ...fromExtras].sort((a, b) =>
  b.createdAt.localeCompare(a.createdAt),
);

/** Browser-persisted product collection (CRUD survives reloads). */
export const productsDemo = createDemoCollection<AdminProduct>("products", adminProductSeed);
