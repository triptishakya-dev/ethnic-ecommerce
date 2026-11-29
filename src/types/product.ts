export type CategorySlug = "sarees" | "lehengas" | "dupattas";

export type Occasion =
  | "wedding"
  | "festive"
  | "party"
  | "bridal"
  | "traditional"
  | "everyday";

export type StockStatus = "in-stock" | "low-stock" | "out-of-stock";

/** A single label/value pair shown in the measurements table. */
export interface Measurement {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category: CategorySlug;
  description: string;
  /** Maximum retail price in INR. */
  mrp: number;
  /** Selling price in INR. */
  price: number;
  /** Whole-number discount percentage, derived from mrp and price. */
  discount: number;
  fabric: string;
  colour: string;
  /** Hex used for the colour swatch in filters. */
  colourHex: string;
  occasions: Occasion[];
  /** Product-specific measurements, differing per category. */
  measurements: Measurement[];
  /** Extra specification rows (care, work, weave...). */
  specifications: Measurement[];
  images: string[];
  stock: StockStatus;
  stockCount: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  /** ISO date used for the "Newest" sort. */
  createdAt: string;
  rating: number;
  reviewCount: number;
  collections: string[];
  videoUrl?: string;
}
