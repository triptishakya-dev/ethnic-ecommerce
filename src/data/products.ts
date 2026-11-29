import { calcDiscount } from "@/lib/format-price";
import type {
  CategorySlug,
  Measurement,
  Occasion,
  Product,
  StockStatus,
} from "@/types/product";
import { detail, portrait, type PhotoKey } from "./images";

/* ----------------------------- measurement helpers ---------------------------- */

function sareeMeasurements(opts: { length?: string; blouse?: string; width?: string } = {}): Measurement[] {
  return [
    { label: "Saree length", value: opts.length ?? "5.5 metres (216 in)" },
    { label: "Blouse piece length", value: opts.blouse ?? "0.8 metre (unstitched)" },
    { label: "Width", value: opts.width ?? "1.1 metres (44 in)" },
  ];
}

function lehengaMeasurements(opts: {
  waist?: string;
  hip?: string;
  length?: string;
  blouse?: string;
  dupatta?: string;
}): Measurement[] {
  return [
    { label: "Waist", value: opts.waist ?? "Up to 36 in (drawstring, adjustable)" },
    { label: "Hip", value: opts.hip ?? "Up to 46 in" },
    { label: "Lehenga length", value: opts.length ?? "41 in" },
    { label: "Blouse", value: opts.blouse ?? "Unstitched 1 metre, fits up to 40 in bust" },
    { label: "Dupatta", value: opts.dupatta ?? "2.5 metres × 1 metre" },
  ];
}

function dupattaMeasurements(opts: { length?: string; width?: string; border?: string } = {}): Measurement[] {
  return [
    { label: "Dupatta length", value: opts.length ?? "2.5 metres (98 in)" },
    { label: "Width", value: opts.width ?? "1 metre (40 in)" },
    { label: "Border depth", value: opts.border ?? "3 in" },
  ];
}

/* --------------------------------- builder ----------------------------------- */

interface Seed {
  n: number;
  name: string;
  slug: string;
  category: CategorySlug;
  description: string;
  mrp: number;
  price: number;
  fabric: string;
  colour: string;
  colourHex: string;
  occasions: Occasion[];
  measurements: Measurement[];
  specs: Measurement[];
  /** Hero photo, a second look and the point to zoom into for detail. */
  hero: PhotoKey;
  alt: PhotoKey;
  zoom?: { fx: number; fy: number };
  stock?: StockStatus;
  stockCount?: number;
  isNew?: boolean;
  isBest?: boolean;
  createdAt: string;
  rating: number;
  reviews: number;
  collections: string[];
  video?: boolean;
}

const SKU_PREFIX: Record<CategorySlug, string> = { sarees: "SR", lehengas: "LH", dupattas: "DP" };

function build(s: Seed): Product {
  const stock = s.stock ?? "in-stock";
  return {
    id: `prd-${String(s.n).padStart(3, "0")}`,
    sku: `AM-${SKU_PREFIX[s.category]}-${String(1000 + s.n)}`,
    name: s.name,
    slug: s.slug,
    category: s.category,
    description: s.description,
    mrp: s.mrp,
    price: s.price,
    discount: calcDiscount(s.mrp, s.price),
    fabric: s.fabric,
    colour: s.colour,
    colourHex: s.colourHex,
    occasions: s.occasions,
    measurements: s.measurements,
    specifications: [
      { label: "Fabric", value: s.fabric },
      { label: "Colour", value: s.colour },
      ...s.specs,
    ],
    images: [
      portrait(s.hero),
      portrait(s.alt),
      detail(s.hero, s.zoom?.fx, s.zoom?.fy),
    ],
    stock,
    stockCount: stock === "out-of-stock" ? 0 : (s.stockCount ?? (stock === "low-stock" ? 3 : 18)),
    isNewArrival: s.isNew ?? false,
    isBestSeller: s.isBest ?? false,
    createdAt: s.createdAt,
    rating: s.rating,
    reviewCount: s.reviews,
    collections: s.collections,
    videoUrl: s.video ? "demo" : undefined,
  };
}

const care = { label: "Care", value: "Dry clean only" };

/* ---------------------------------- catalogue --------------------------------- */

export const products: Product[] = [
  /* ------------------------------- SAREES ------------------------------- */
  build({
    n: 1,
    name: "Gulab Banarasi Silk Saree",
    slug: "gulab-banarasi-silk-saree",
    category: "sarees",
    description:
      "A rose-pink Banarasi silk saree woven with a gold zari border and a traditional kadhua motif pallu. Soft, lustrous and substantial — made for wedding functions and festive evenings. Comes with an unstitched running blouse piece.",
    mrp: 8999,
    price: 6299,
    fabric: "Banarasi Silk",
    colour: "Rose Pink",
    colourHex: "#d98ba0",
    occasions: ["wedding", "festive", "traditional"],
    measurements: sareeMeasurements(),
    specs: [{ label: "Weave", value: "Kadhua zari" }, { label: "Origin", value: "Varanasi" }, care],
    hero: "pinkOrangeSari",
    alt: "sariPosing",
    zoom: { fx: 0.5, fy: 0.55 },
    isNew: true,
    isBest: true,
    createdAt: "2026-11-20",
    rating: 4.8,
    reviews: 126,
    collections: ["silk-edit", "festive-glamour"],
    video: true,
  }),
  build({
    n: 2,
    name: "Pastel Dreams Organza Saree",
    slug: "pastel-dreams-organza-saree",
    category: "sarees",
    description:
      "Feather-light organza in a soft ivory-champagne tone, finished with a delicate sequin scallop border. Drapes beautifully and photographs even better — a favourite for day weddings and sangeet.",
    mrp: 5499,
    price: 3899,
    fabric: "Organza",
    colour: "Ivory Champagne",
    colourHex: "#eadfca",
    occasions: ["party", "wedding", "festive"],
    measurements: sareeMeasurements({ length: "5.4 metres (212 in)", blouse: "0.9 metre (unstitched)" }),
    specs: [{ label: "Work", value: "Sequin scallop border" }, care],
    hero: "whiteSariNecklace",
    alt: "sariWalkingPark",
    zoom: { fx: 0.5, fy: 0.5 },
    isNew: true,
    createdAt: "2026-11-24",
    rating: 4.6,
    reviews: 74,
    collections: ["pastel-dreams"],
  }),
  build({
    n: 3,
    name: "Emerald Kanjivaram Silk Saree",
    slug: "emerald-kanjivaram-silk-saree",
    category: "sarees",
    description:
      "Deep emerald Kanjivaram silk with a contrast temple border and rich butta work across the body. Pure mulberry silk, heavy at the pallu, in the south-Indian bridal tradition.",
    mrp: 12999,
    price: 9499,
    fabric: "Kanjivaram Silk",
    colour: "Emerald Green",
    colourHex: "#1f6b4f",
    occasions: ["wedding", "bridal", "traditional"],
    measurements: sareeMeasurements({ length: "6 metres (236 in)", blouse: "1 metre (unstitched, contrast)" }),
    specs: [{ label: "Weave", value: "Temple border, zari butta" }, { label: "Origin", value: "Kanchipuram" }, care],
    hero: "greenSari",
    alt: "greenSariSmile",
    zoom: { fx: 0.5, fy: 0.62 },
    isBest: true,
    createdAt: "2026-10-30",
    rating: 4.9,
    reviews: 203,
    collections: ["silk-edit", "royal-bridal"],
    video: true,
  }),
  build({
    n: 4,
    name: "Monochrome Georgette Saree",
    slug: "monochrome-georgette-saree",
    category: "sarees",
    description:
      "A modern black-and-ivory georgette saree with a graphic print and a clean satin border. Lightweight, easy to drape and effortless to pair — equally at home at the office or a cocktail evening.",
    mrp: 3299,
    price: 2299,
    fabric: "Georgette",
    colour: "Black & Ivory",
    colourHex: "#2b2b2b",
    occasions: ["party", "everyday"],
    measurements: sareeMeasurements({ length: "5.5 metres (216 in)", blouse: "0.8 metre (printed)" }),
    specs: [{ label: "Print", value: "Digital geometric" }, { label: "Care", value: "Gentle hand wash or dry clean" }],
    hero: "blackWhiteSaree",
    alt: "redBlackSmile",
    zoom: { fx: 0.5, fy: 0.6 },
    isNew: true,
    createdAt: "2026-11-18",
    rating: 4.4,
    reviews: 58,
    collections: ["under-2999"],
  }),
  build({
    n: 5,
    name: "Amethyst Zari Silk Saree",
    slug: "amethyst-zari-silk-saree",
    category: "sarees",
    description:
      "Rich amethyst-purple silk woven with an all-over gold zari lattice and a broad woven border. A regal choice for festive gatherings and Diwali evenings.",
    mrp: 7499,
    price: 5199,
    fabric: "Art Silk",
    colour: "Amethyst Purple",
    colourHex: "#6d3f8c",
    occasions: ["festive", "wedding"],
    measurements: sareeMeasurements({ blouse: "0.8 metre (unstitched, zari)" }),
    specs: [{ label: "Work", value: "All-over zari lattice" }, care],
    hero: "purpleGoldSari",
    alt: "goldFloralSari",
    zoom: { fx: 0.5, fy: 0.55 },
    isNew: true,
    isBest: true,
    createdAt: "2026-11-22",
    rating: 4.7,
    reviews: 91,
    collections: ["silk-edit", "festive-glamour"],
  }),
  build({
    n: 6,
    name: "Midnight Chanderi Saree",
    slug: "midnight-chanderi-saree",
    category: "sarees",
    description:
      "Handloom Chanderi in midnight blue with a sunshine-yellow border and traditional coin motifs. Sheer, airy and quietly elegant — perfect for summer weddings and festive lunches.",
    mrp: 4299,
    price: 2999,
    fabric: "Chanderi",
    colour: "Midnight Blue",
    colourHex: "#1d2f5a",
    occasions: ["traditional", "festive", "everyday"],
    measurements: sareeMeasurements({ length: "5.5 metres (216 in)", blouse: "0.8 metre (unstitched)" }),
    specs: [{ label: "Weave", value: "Handloom, coin motifs" }, { label: "Origin", value: "Chanderi, MP" }, care],
    hero: "blueYellowSari",
    alt: "colourfulSari",
    zoom: { fx: 0.5, fy: 0.5 },
    createdAt: "2026-10-12",
    rating: 4.5,
    reviews: 67,
    collections: ["silk-edit"],
  }),
  build({
    n: 7,
    name: "Ruby Paithani Silk Saree",
    slug: "ruby-paithani-silk-saree",
    category: "sarees",
    description:
      "A ruby-red Paithani-style silk with an antique-gold peacock pallu. Rich and ceremonial, it brings the Maharashtrian bridal tradition to a modern wardrobe.",
    mrp: 9999,
    price: 7499,
    fabric: "Paithani Silk",
    colour: "Ruby Red",
    colourHex: "#a3202f",
    occasions: ["wedding", "bridal", "traditional"],
    measurements: sareeMeasurements({ length: "6 metres (236 in)", blouse: "0.9 metre (unstitched)" }),
    specs: [{ label: "Motif", value: "Peacock pallu" }, { label: "Weave", value: "Zari brocade" }, care],
    hero: "redGoldSari",
    alt: "redWhiteFloralSari",
    zoom: { fx: 0.5, fy: 0.55 },
    stock: "low-stock",
    stockCount: 3,
    createdAt: "2026-09-28",
    rating: 4.8,
    reviews: 142,
    collections: ["silk-edit", "royal-bridal"],
  }),
  build({
    n: 8,
    name: "Marigold Sunset Kota Doria Saree",
    slug: "marigold-sunset-kota-doria-saree",
    category: "sarees",
    description:
      "A breezy Kota Doria saree in warm peach and marigold with a contrast border and fine khat checks. Light cotton-silk blend — comfortable all day and easy to maintain.",
    mrp: 2599,
    price: 1799,
    fabric: "Kota Doria",
    colour: "Peach & Marigold",
    colourHex: "#f0a36b",
    occasions: ["everyday", "traditional"],
    measurements: sareeMeasurements({ length: "5.5 metres (216 in)", blouse: "0.8 metre (unstitched)" }),
    specs: [{ label: "Weave", value: "Khat checks" }, { label: "Care", value: "Gentle hand wash" }],
    hero: "redWhiteSari",
    alt: "redBrownSari",
    zoom: { fx: 0.5, fy: 0.6 },
    createdAt: "2026-09-10",
    rating: 4.3,
    reviews: 49,
    collections: ["under-2999"],
  }),

  /* ------------------------------ LEHENGAS ------------------------------ */
  build({
    n: 9,
    name: "Royal Crimson Bridal Lehenga",
    slug: "royal-crimson-bridal-lehenga",
    category: "lehengas",
    description:
      "A showstopping crimson bridal lehenga hand-embroidered with zardozi, sequins and dabka across a flared silhouette. Includes a matching blouse piece, a net dupatta with scalloped borders and a second veil dupatta.",
    mrp: 38999,
    price: 28999,
    fabric: "Raw Silk & Net",
    colour: "Crimson Red",
    colourHex: "#b0122c",
    occasions: ["bridal", "wedding"],
    measurements: lehengaMeasurements({
      waist: "Up to 38 in (inner drawstring)",
      hip: "Up to 48 in",
      length: "42 in",
      blouse: "Unstitched 1.2 metres, fits up to 42 in bust",
      dupatta: "2.8 metres × 1.1 metres + veil 3 metres",
    }),
    specs: [{ label: "Work", value: "Zardozi, dabka, sequins" }, { label: "Lining", value: "Satin" }, care],
    hero: "brideRedVeil",
    alt: "brideRedGoldDetail",
    zoom: { fx: 0.5, fy: 0.62 },
    isBest: true,
    stock: "low-stock",
    stockCount: 2,
    createdAt: "2026-10-05",
    rating: 4.9,
    reviews: 88,
    collections: ["royal-bridal", "festive-glamour"],
    video: true,
  }),
  build({
    n: 10,
    name: "Blush Rose Embroidered Lehenga",
    slug: "blush-rose-embroidered-lehenga",
    category: "lehengas",
    description:
      "A romantic blush-pink lehenga with thread-and-pearl floral embroidery and a matching net dupatta. Light on the shoulders and generous in flare — ideal for engagements and sangeet.",
    mrp: 21999,
    price: 15999,
    fabric: "Net & Satin",
    colour: "Blush Pink",
    colourHex: "#e9b8c4",
    occasions: ["wedding", "party", "festive"],
    measurements: lehengaMeasurements({ length: "40 in" }),
    specs: [{ label: "Work", value: "Thread, pearl & sequin" }, care],
    hero: "pinkEmbroideredLehenga",
    alt: "doorwayPose",
    zoom: { fx: 0.5, fy: 0.55 },
    isNew: true,
    isBest: true,
    createdAt: "2026-11-26",
    rating: 4.8,
    reviews: 64,
    collections: ["pastel-dreams", "royal-bridal"],
    video: true,
  }),
  build({
    n: 11,
    name: "Haldi Marigold Lehenga Set",
    slug: "haldi-marigold-lehenga-set",
    category: "lehengas",
    description:
      "A sunny marigold-yellow lehenga with maroon contrast borders and gota patti detailing, made for haldi and mehendi ceremonies. Cotton-silk, breathable and easy to dance in.",
    mrp: 11499,
    price: 7999,
    fabric: "Cotton Silk",
    colour: "Marigold Yellow",
    colourHex: "#e8a317",
    occasions: ["festive", "wedding", "traditional"],
    measurements: lehengaMeasurements({ length: "40 in", dupatta: "2.3 metres × 1 metre" }),
    specs: [{ label: "Work", value: "Gota patti borders" }, care],
    hero: "yellowMaroon",
    alt: "goldDress",
    zoom: { fx: 0.5, fy: 0.6 },
    isNew: true,
    createdAt: "2026-11-15",
    rating: 4.6,
    reviews: 41,
    collections: ["festive-glamour"],
  }),
  build({
    n: 12,
    name: "Maroon Velvet Bridal Lehenga",
    slug: "maroon-velvet-bridal-lehenga",
    category: "lehengas",
    description:
      "Plush maroon velvet with heavy gold resham and zari embroidery, cut for winter weddings. Includes a contrast net dupatta and a statement blouse with embellished sleeves.",
    mrp: 33999,
    price: 25499,
    fabric: "Velvet",
    colour: "Deep Maroon",
    colourHex: "#5e1a2b",
    occasions: ["bridal", "wedding"],
    measurements: lehengaMeasurements({ waist: "Up to 38 in", hip: "Up to 48 in", length: "42 in" }),
    specs: [{ label: "Work", value: "Resham & zari" }, { label: "Season", value: "Autumn–Winter" }, care],
    hero: "maroonLehenga",
    alt: "ornateGowns",
    zoom: { fx: 0.5, fy: 0.6 },
    createdAt: "2026-10-18",
    rating: 4.7,
    reviews: 52,
    collections: ["royal-bridal"],
  }),
  build({
    n: 13,
    name: "Zardozi Wedding Lehenga",
    slug: "zardozi-wedding-lehenga",
    category: "lehengas",
    description:
      "A traditional red-and-gold wedding lehenga with dense zardozi on the skirt and a delicate border scatter. Comes with a double-layered dupatta and an elegantly structured blouse piece.",
    mrp: 27999,
    price: 20999,
    fabric: "Silk Brocade",
    colour: "Red & Gold",
    colourHex: "#a8182a",
    occasions: ["wedding", "bridal", "traditional"],
    measurements: lehengaMeasurements({ length: "41 in" }),
    specs: [{ label: "Work", value: "Zardozi, cutdana" }, care],
    hero: "redGoldBridal",
    alt: "redBridal",
    zoom: { fx: 0.5, fy: 0.6 },
    createdAt: "2026-09-20",
    rating: 4.8,
    reviews: 77,
    collections: ["royal-bridal"],
  }),
  build({
    n: 14,
    name: "Wine & Ivory Festive Lehenga",
    slug: "wine-ivory-festive-lehenga",
    category: "lehengas",
    description:
      "A wine-toned lehenga with ivory floral embroidery and a contrasting dupatta. Rich, graphic and festive — a modern alternative to head-to-toe red.",
    mrp: 17499,
    price: 12999,
    fabric: "Georgette",
    colour: "Wine & Ivory",
    colourHex: "#7a1f3d",
    occasions: ["festive", "party", "wedding"],
    measurements: lehengaMeasurements({ length: "40 in" }),
    specs: [{ label: "Work", value: "Floral thread embroidery" }, care],
    hero: "redWhiteBridal",
    alt: "redGoldBridal2",
    zoom: { fx: 0.5, fy: 0.6 },
    isNew: true,
    createdAt: "2026-11-12",
    rating: 4.5,
    reviews: 33,
    collections: ["festive-glamour"],
  }),

  /* ------------------------------ DUPATTAS ------------------------------ */
  build({
    n: 15,
    name: "Charcoal Chikankari Dupatta",
    slug: "charcoal-chikankari-dupatta",
    category: "dupattas",
    description:
      "A charcoal georgette dupatta with fine Lucknowi chikankari embroidery in black thread. Understated and versatile — it lifts a plain kurta set in seconds.",
    mrp: 2199,
    price: 1499,
    fabric: "Georgette",
    colour: "Charcoal Grey",
    colourHex: "#555459",
    occasions: ["everyday", "party"],
    measurements: dupattaMeasurements(),
    specs: [{ label: "Work", value: "Lucknowi chikankari" }, { label: "Care", value: "Gentle hand wash" }],
    hero: "greyDupatta",
    alt: "blueScarf",
    zoom: { fx: 0.5, fy: 0.5 },
    isNew: true,
    createdAt: "2026-11-25",
    rating: 4.5,
    reviews: 38,
    collections: ["under-2999"],
  }),
  build({
    n: 16,
    name: "Sage Green Bandhani Dupatta",
    slug: "sage-green-bandhani-dupatta",
    category: "dupattas",
    description:
      "A soft sage-green Bandhani dupatta in pure Gajji silk, hand-tied by artisans in Kutch. Each piece is slightly different.",
    mrp: 3299,
    price: 2299,
    fabric: "Gajji Silk",
    colour: "Sage Green",
    colourHex: "#9bb59a",
    occasions: ["festive", "traditional"],
    measurements: dupattaMeasurements({ border: "Gota lace 2 in" }),
    specs: [{ label: "Technique", value: "Hand-tied Bandhani" }, { label: "Origin", value: "Kutch" }, care],
    hero: "greenPinkOutfit",
    alt: "greenFloral",
    zoom: { fx: 0.5, fy: 0.55 },
    isNew: true,
    isBest: true,
    createdAt: "2026-11-21",
    rating: 4.7,
    reviews: 59,
    collections: ["under-2999", "festive-glamour"],
  }),
  build({
    n: 17,
    name: "Phulkari Embroidered Dupatta",
    slug: "phulkari-embroidered-dupatta",
    category: "dupattas",
    description:
      "A hand-embroidered Phulkari dupatta in bright silk thread on a soft cotton base. A Punjabi classic that adds colour to any plain outfit.",
    mrp: 2499,
    price: 1699,
    fabric: "Cotton",
    colour: "Multicolour",
    colourHex: "#d6567a",
    occasions: ["traditional", "festive", "everyday"],
    measurements: dupattaMeasurements({ width: "0.95 metre (38 in)" }),
    specs: [{ label: "Work", value: "Hand Phulkari" }, { label: "Care", value: "Gentle hand wash" }],
    hero: "floralScarf",
    alt: "clothPile",
    zoom: { fx: 0.5, fy: 0.5 },
    isNew: true,
    createdAt: "2026-11-10",
    rating: 4.4,
    reviews: 27,
    collections: ["under-2999"],
  }),
  build({
    n: 18,
    name: "Indigo Chanderi Dupatta",
    slug: "indigo-chanderi-dupatta",
    category: "dupattas",
    description:
      "A sheer indigo Chanderi dupatta with gold zari border and tiny buttis. Weightless, crisp and polished — pair with a solid suit or lehenga.",
    mrp: 1899,
    price: 1299,
    fabric: "Chanderi",
    colour: "Indigo Blue",
    colourHex: "#2e3f8f",
    occasions: ["traditional", "everyday", "festive"],
    measurements: dupattaMeasurements(),
    specs: [{ label: "Weave", value: "Handloom, zari border" }, care],
    hero: "blueShawl",
    alt: "tealFabric",
    zoom: { fx: 0.5, fy: 0.5 },
    createdAt: "2026-10-08",
    rating: 4.3,
    reviews: 31,
    collections: ["pastel-dreams", "under-2999"],
  }),
  build({
    n: 19,
    name: "Crimson Zari Silk Dupatta",
    slug: "crimson-zari-silk-dupatta",
    category: "dupattas",
    description:
      "A rich crimson silk dupatta with an antique-gold zari border and scattered butti. A single statement piece that transforms a plain lehenga or suit for weddings.",
    mrp: 4299,
    price: 2999,
    fabric: "Silk",
    colour: "Crimson Gold",
    colourHex: "#9c1a2c",
    occasions: ["wedding", "festive", "bridal"],
    measurements: dupattaMeasurements({ length: "2.7 metres (106 in)", border: "4 in zari" }),
    specs: [{ label: "Work", value: "Zari border & butti" }, care],
    hero: "redGoldClose",
    alt: "redWhiteBlueTextile",
    zoom: { fx: 0.5, fy: 0.5 },
    stock: "out-of-stock",
    createdAt: "2026-08-30",
    rating: 4.6,
    reviews: 44,
    collections: ["silk-edit", "under-2999"],
  }),
];
