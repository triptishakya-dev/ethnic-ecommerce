export interface AdminCategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  active: boolean;
  /** `null` for top-level categories. */
  parentId: string | null;
  /** "smart" categories (New Arrivals) are filled automatically from product flags. */
  kind: "regular" | "smart";
}

export interface AdminCollection {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  featured: boolean;
  active: boolean;
  /** Lower numbers appear first. */
  order: number;
  /** Position on the homepage when featured (lower first). */
  featuredOrder?: number;
}
