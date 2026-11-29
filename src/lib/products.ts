import { categories } from "@/data/categories";
import { products } from "@/data/products";
import type { CategorySlug, Product } from "@/types/product";

export function getAllProducts(): Product[] {
  return products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getProductsByCategory(slug: string): Product[] {
  if (slug === "all") return products;
  if (slug === "new-arrivals") return products.filter((p) => p.isNewArrival);
  return products.filter((p) => p.category === (slug as CategorySlug));
}

export function getNewArrivals(limit = 8): Product[] {
  return [...products]
    .filter((p) => p.isNewArrival)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export function getBestSellers(limit = 8): Product[] {
  return products.filter((p) => p.isBestSeller).slice(0, limit);
}

export function getProductsByCollection(slug: string): Product[] {
  return products.filter((p) => p.collections.includes(slug));
}

/** Same-category products first, then shared occasions. */
export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return products
    .filter((p) => p.id !== product.id)
    .map((p) => ({
      p,
      score:
        (p.category === product.category ? 10 : 0) +
        p.occasions.filter((o) => product.occasions.includes(o)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p);
}

export function getCategoryStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export function getProductStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

/** Simple multi-term search over name, fabric, colour, category and occasions. */
export function searchProducts(query: string): Product[] {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.replace(/[^a-z0-9₹]/g, ""))
    .filter(Boolean);
  if (terms.length === 0) return [];
  return products.filter((p) => {
    const haystack = [p.name, p.fabric, p.colour, p.category, p.description, ...p.occasions, ...p.collections]
      .join(" ")
      .toLowerCase();
    return terms.every((t) => haystack.includes(t) || haystack.includes(t.replace(/s$/, "")));
  });
}
