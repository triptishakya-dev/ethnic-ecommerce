/** Category slug. Defaults are sarees, lehengas and dupattas, but admins can add more. */
export type AdminCategorySlug = string;

export type StockState = "in-stock" | "low-stock" | "out-of-stock";

export interface MeasurementField {
  label: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  /** e.g. "Size M" or "Maroon". */
  label: string;
  sku: string;
  stock: number;
}

export interface AdminProduct {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category: AdminCategorySlug;
  subcategory?: string;
  /** Collection ids this product belongs to. */
  collections: string[];
  shortDescription: string;
  description: string;
  tags: string[];

  /** Marked price. */
  mrp: number;
  /** Retail selling price. */
  price: number;
  wholesalePrice: number;
  wholesaleMinQty: number;
  /** GST rate in percent (prices are tax-inclusive). */
  gstRate: number;

  stock: number;
  lowStockThreshold: number;
  allowBackorders: boolean;

  fabric: string;
  colour: string;
  pattern: string;
  occasions: string[];
  workType: string;
  care: string;
  origin: string;
  /** Category-specific measurements; products never share a forced fixed set. */
  measurements: MeasurementField[];

  images: string[];
  videoUrl?: string;
  /** Optional colour/size variants. When present, product stock is the sum of variant stock. */
  variants?: ProductVariant[];

  active: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  createdAt: string;
  /** Lifetime units sold (demo). */
  unitsSold: number;
}

export function stockState(p: Pick<AdminProduct, "stock" | "lowStockThreshold">): StockState {
  if (p.stock <= 0) return "out-of-stock";
  if (p.stock <= p.lowStockThreshold) return "low-stock";
  return "in-stock";
}

export function discountPercent(mrp: number, price: number): number {
  if (mrp <= 0 || price >= mrp) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}
