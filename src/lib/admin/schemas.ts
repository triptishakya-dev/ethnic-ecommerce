import { z } from "zod";

const num = (msg: string) => z.number({ error: msg });

/** Fields shared by every product form submit. Uniqueness checks are added by `productSchema`. */
const productFields = z.object({
  name: z.string().trim().min(3, "Enter at least 3 characters").max(120, "Keep the name under 120 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Enter a URL slug")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only"),
  sku: z.string().trim().min(3, "SKU must be at least 3 characters").max(40, "SKU is too long"),
  shortDescription: z.string().trim().min(10, "Add a short summary (10+ characters)").max(200, "Keep it under 200 characters"),
  description: z.string().trim().min(20, "Add a few more details (20+ characters)"),
  category: z.string().min(1, "Choose a category"),
  subcategory: z.string().optional(),
  collections: z.array(z.string()),
  tags: z.array(z.string()),

  mrp: num("Enter the MRP").positive("MRP must be above 0"),
  price: num("Enter the selling price").positive("Selling price must be above 0"),
  wholesalePrice: num("Enter the wholesale price").positive("Wholesale price must be above 0"),
  wholesaleMinQty: num("Enter a minimum quantity").int("Use a whole number").min(1, "Minimum is 1"),
  gstRate: num("Choose a GST rate").refine((v) => [0, 5, 12, 18].includes(v), "Choose 0, 5, 12 or 18%"),

  fabric: z.string().trim().min(1, "Enter the fabric"),
  colour: z.string().trim().min(1, "Enter the colour"),
  pattern: z.string().trim(),
  occasions: z.array(z.string()),
  workType: z.string().trim(),
  care: z.string().trim(),
  origin: z.string().trim(),

  measurements: z.array(z.object({ label: z.string().trim().min(1, "Name this measurement"), value: z.string().trim() })),

  images: z.array(z.string()).min(1, "Add at least one product image"),
  videoUrl: z.union([z.literal(""), z.url("Enter a full URL, e.g. https://youtu.be/…")]).optional(),
  variants: z.array(
    z.object({
      id: z.string(),
      label: z.string().trim().min(1, "Name the variant"),
      sku: z.string().trim().min(1, "Variant SKU"),
      stock: num("Enter stock").int("Whole number").min(0, "Can't be negative"),
    }),
  ),

  stock: num("Enter available stock").int("Use a whole number").min(0, "Stock can't be negative"),
  lowStockThreshold: num("Enter a threshold").int("Use a whole number").min(0, "Can't be negative"),
  allowBackorders: z.boolean(),

  active: z.boolean(),
  isNewArrival: z.boolean(),
  isBestSeller: z.boolean(),
  isFeatured: z.boolean(),
});

export type ProductFormValues = z.infer<typeof productFields>;

interface Existing {
  id: string;
  sku: string;
  slug: string;
}

export function productSchema(existing: Existing[], currentId?: string) {
  const others = existing.filter((p) => p.id !== currentId);
  return productFields.superRefine((v, ctx) => {
    if (v.price > v.mrp) ctx.addIssue({ code: "custom", path: ["price"], message: "Selling price can't be higher than MRP" });
    if (v.wholesalePrice > v.price)
      ctx.addIssue({ code: "custom", path: ["wholesalePrice"], message: "Wholesale price should not exceed the retail price" });
    if (others.some((p) => p.sku.toLowerCase() === v.sku.toLowerCase()))
      ctx.addIssue({ code: "custom", path: ["sku"], message: "Another product already uses this SKU" });
    if (others.some((p) => p.slug === v.slug)) ctx.addIssue({ code: "custom", path: ["slug"], message: "Another product already uses this slug" });
  });
}

/* ------------------------------- smaller forms ------------------------------- */

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(60, "Keep it under 60 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Enter a slug")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only"),
  description: z.string().trim().max(200, "Keep it under 200 characters"),
  parentId: z.string(),
  active: z.boolean(),
});
export type CategoryFormValues = z.infer<typeof categorySchema>;

export const collectionSchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(60, "Keep it under 60 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Enter a slug")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only"),
  description: z.string().trim().min(10, "Add a short description (10+ characters)").max(240, "Keep it under 240 characters"),
  order: num("Enter a display order").int("Use a whole number").min(1, "Minimum is 1"),
  featured: z.boolean(),
  active: z.boolean(),
});
export type CollectionFormValues = z.infer<typeof collectionSchema>;

export const stockUpdateSchema = z.object({
  quantity: num("Enter the new quantity").int("Use a whole number").min(0, "Quantity can't be negative"),
  note: z.string().trim().max(120, "Keep the note under 120 characters").optional(),
});
export type StockUpdateValues = z.infer<typeof stockUpdateSchema>;

export const stockAdjustSchema = z.object({
  direction: z.enum(["add", "remove"]),
  amount: num("Enter an amount").int("Use a whole number").min(1, "Enter at least 1"),
  reason: z.enum(["restock", "damaged", "returned", "correction", "offline-sale"]),
  note: z.string().trim().max(120, "Keep the note under 120 characters").optional(),
});
export type StockAdjustValues = z.infer<typeof stockAdjustSchema>;
