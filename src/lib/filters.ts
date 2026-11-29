import { occasions as occasionInfo } from "@/data/collections";
import { SORT_OPTIONS, type SortValue } from "@/lib/constants";
import type { Product } from "@/types/product";

/* ------------------------------ colour families ------------------------------ */

export const COLOUR_FAMILIES = [
  { name: "Pink", hex: "#d98ba0", match: /pink|rose|blush/ },
  { name: "Red", hex: "#b0122c", match: /red|crimson|ruby/ },
  { name: "Maroon", hex: "#5e1a2b", match: /maroon|wine/ },
  { name: "Orange & Yellow", hex: "#e8a317", match: /yellow|marigold|peach|orange/ },
  { name: "Green", hex: "#4f8a6b", match: /green|sage|emerald/ },
  { name: "Blue", hex: "#2e4a8f", match: /blue|indigo|midnight/ },
  { name: "Purple", hex: "#6d3f8c", match: /purple|amethyst/ },
  { name: "Black & Grey", hex: "#3a3a3d", match: /black|charcoal|grey/ },
  { name: "Ivory & Cream", hex: "#eadfca", match: /ivory|champagne|cream/ },
  { name: "Multicolour", hex: "conic", match: /multi/ },
] as const;

/** Checked in this order so e.g. "Wine & Ivory" resolves to Maroon, "Black & Ivory" to Black & Grey. */
const FAMILY_ORDER = ["Multicolour", "Maroon", "Black & Grey", "Ivory & Cream", "Pink", "Red", "Orange & Yellow", "Green", "Blue", "Purple"];

export function colourFamily(product: Product): string {
  const name = product.colour.toLowerCase();
  for (const fam of FAMILY_ORDER) {
    const def = COLOUR_FAMILIES.find((f) => f.name === fam)!;
    if (def.match.test(name)) return fam;
  }
  return "Multicolour";
}

/* --------------------------------- filters ---------------------------------- */

export interface ListingFilters {
  category: string[];
  fabric: string[];
  colour: string[];
  occasion: string[];
  minPrice?: number;
  maxPrice?: number;
  inStock: boolean;
  minDiscount: number;
  sort: SortValue;
}

type ParamsLike = { get(name: string): string | null; getAll(name: string): string[] };

const validSorts = new Set<string>(SORT_OPTIONS.map((o) => o.value));

function num(v: string | null): number | undefined {
  if (v === null || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export function parseFilters(sp: ParamsLike): ListingFilters {
  const sort = sp.get("sort");
  return {
    category: sp.getAll("category"),
    fabric: sp.getAll("fabric"),
    colour: sp.getAll("colour"),
    occasion: sp.getAll("occasion"),
    minPrice: num(sp.get("minPrice")),
    maxPrice: num(sp.get("maxPrice")),
    inStock: sp.get("availability") === "in-stock",
    minDiscount: num(sp.get("minDiscount")) ?? 0,
    sort: sort && validSorts.has(sort) ? (sort as SortValue) : "newest",
  };
}

export function applyFilters(products: Product[], f: ListingFilters): Product[] {
  return products.filter((p) => {
    if (f.category.length && !f.category.includes(p.category)) return false;
    if (f.fabric.length && !f.fabric.includes(p.fabric)) return false;
    if (f.colour.length && !f.colour.includes(colourFamily(p))) return false;
    if (f.occasion.length && !p.occasions.some((o) => f.occasion.includes(o))) return false;
    if (f.minPrice !== undefined && p.price < f.minPrice) return false;
    if (f.maxPrice !== undefined && p.price > f.maxPrice) return false;
    if (f.inStock && p.stock === "out-of-stock") return false;
    if (f.minDiscount && p.discount < f.minDiscount) return false;
    return true;
  });
}

export function sortProducts(products: Product[], sort: SortValue): Product[] {
  const list = [...products];
  switch (sort) {
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    case "best-sellers":
      return list.sort(
        (a, b) =>
          Number(b.isBestSeller) - Number(a.isBestSeller) ||
          b.rating * b.reviewCount - a.rating * a.reviewCount,
      );
    default:
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}

/** Number of filter groups the user has narrowed (used for the mobile badge). */
export function countActiveFilters(f: ListingFilters, bounds?: { min: number; max: number }): number {
  let n = f.category.length + f.fabric.length + f.colour.length + f.occasion.length;
  if (f.minPrice !== undefined || f.maxPrice !== undefined) {
    const isDefault = bounds && (f.minPrice ?? bounds.min) <= bounds.min && (f.maxPrice ?? bounds.max) >= bounds.max;
    if (!isDefault) n += 1;
  }
  if (f.inStock) n += 1;
  if (f.minDiscount) n += 1;
  return n;
}

/* --------------------------------- facets ----------------------------------- */

export interface FacetValue {
  value: string;
  label: string;
  count: number;
  hex?: string;
}

export interface Facets {
  categories: FacetValue[];
  fabrics: FacetValue[];
  colours: FacetValue[];
  occasions: FacetValue[];
  priceMin: number;
  priceMax: number;
}

function tally<T extends string>(values: T[]): Map<T, number> {
  const m = new Map<T, number>();
  values.forEach((v) => m.set(v, (m.get(v) ?? 0) + 1));
  return m;
}

const categoryLabel: Record<string, string> = { sarees: "Sarees", lehengas: "Lehengas", dupattas: "Dupattas" };

export function buildFacets(products: Product[]): Facets {
  const categories = [...tally(products.map((p) => p.category))].map(([value, count]) => ({
    value,
    label: categoryLabel[value] ?? value,
    count,
  }));
  const fabrics = [...tally(products.map((p) => p.fabric))]
    .map(([value, count]) => ({ value, label: value, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  const colours = [...tally(products.map(colourFamily))]
    .map(([value, count]) => ({
      value,
      label: value,
      count,
      hex: COLOUR_FAMILIES.find((c) => c.name === value)?.hex,
    }))
    .sort((a, b) => b.count - a.count);
  const occasions = [...tally(products.flatMap((p) => p.occasions))]
    .map(([value, count]) => ({
      value,
      label: occasionInfo.find((o) => o.slug === value)?.name ?? value,
      count,
    }))
    .sort((a, b) => b.count - a.count);
  const prices = products.map((p) => p.price);
  return {
    categories,
    fabrics,
    colours,
    occasions,
    priceMin: prices.length ? Math.floor(Math.min(...prices) / 500) * 500 : 0,
    priceMax: prices.length ? Math.ceil(Math.max(...prices) / 500) * 500 : 0,
  };
}

export const DISCOUNT_STEPS = [
  { value: 0, label: "Any discount" },
  { value: 20, label: "20% or more" },
  { value: 25, label: "25% or more" },
  { value: 30, label: "30% or more" },
] as const;
