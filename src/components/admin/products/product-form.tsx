"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, Save, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { AdminCard } from "@/components/admin/common/admin-card";
import { AdminImage } from "@/components/admin/common/admin-image";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { ConfirmDialog } from "@/components/admin/common/confirm-dialog";
import { adminField, adminTextarea, Field, NativeSelect, ToggleRow } from "@/components/admin/common/form-controls";
import { StatusBadge } from "@/components/admin/common/status-badge";
import { Button } from "@/components/ui/button";
import { categoriesDemo } from "@/data/admin/categories";
import { collectionsDemo } from "@/data/admin/collections";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { useHydrated } from "@/hooks/use-hydrated";
import { DEMO_TODAY } from "@/lib/admin/constants";
import { nextId, slugify } from "@/lib/admin/demo-storage";
import { formatCurrency } from "@/lib/admin/format-currency";
import { presetFor, switchMeasurementCategory } from "@/lib/admin/measurements";
import { productSchema, type ProductFormValues } from "@/lib/admin/schemas";
import { cn } from "@/lib/utils";
import { stockState, type AdminProduct } from "@/types/admin/product";
import { MeasurementFields } from "./measurement-fields";
import { PricingFields } from "./pricing-fields";
import { ProductImageUpload } from "./product-image-upload";
import { ProductVariants } from "./product-variants";

const OCCASIONS = ["Wedding", "Bridal", "Festive", "Party", "Traditional", "Everyday"];

function toFormValues(p?: AdminProduct): Partial<ProductFormValues> {
  if (p) {
    return {
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      shortDescription: p.shortDescription,
      description: p.description,
      category: p.category,
      subcategory: p.subcategory ?? "",
      collections: p.collections,
      tags: p.tags,
      mrp: p.mrp,
      price: p.price,
      wholesalePrice: p.wholesalePrice,
      wholesaleMinQty: p.wholesaleMinQty,
      gstRate: p.gstRate,
      fabric: p.fabric,
      colour: p.colour,
      pattern: p.pattern,
      occasions: p.occasions,
      workType: p.workType,
      care: p.care,
      origin: p.origin,
      measurements: p.measurements.map((m) => ({ ...m })),
      images: p.images,
      videoUrl: p.videoUrl ?? "",
      variants: p.variants ?? [],
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      allowBackorders: p.allowBackorders,
      active: p.active,
      isNewArrival: p.isNewArrival,
      isBestSeller: p.isBestSeller,
      isFeatured: p.isFeatured,
    };
  }
  return {
    name: "",
    slug: "",
    sku: "",
    shortDescription: "",
    description: "",
    category: "sarees",
    subcategory: "",
    collections: [],
    tags: [],
    wholesaleMinQty: 10,
    gstRate: 5,
    fabric: "",
    colour: "",
    pattern: "",
    occasions: [],
    workType: "",
    care: "Dry clean only",
    origin: "India",
    measurements: presetFor("sarees").map((f) => ({ label: f.label, value: "" })),
    images: [],
    videoUrl: "",
    variants: [],
    stock: 0,
    lowStockThreshold: 5,
    allowBackorders: false,
    active: true,
    isNewArrival: false,
    isBestSeller: false,
    isFeatured: false,
  };
}

export function ProductForm({ mode, product }: { mode: "create" | "edit"; product?: AdminProduct }) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const products = useDemoCollection(productsDemo);
  const { items: categories } = useDemoCollection(categoriesDemo);
  const { items: collections } = useDemoCollection(collectionsDemo);

  const schema = useMemo(() => productSchema(products.items, product?.id), [products.items, product?.id]);
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(product),
    mode: "onTouched",
  });
  const { register, handleSubmit, watch, setValue, getValues, formState } = form;
  const { errors, isSubmitting } = formState;

  const [slugEdited, setSlugEdited] = useState(mode === "edit");
  const [tagText, setTagText] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const hydrated = useHydrated();

  // React Hook Form's watch() can't be memoized by the React Compiler; the form is small enough that this is fine.
  // eslint-disable-next-line react-hooks/incompatible-library
  const category = watch("category");
  const images = watch("images");
  const variants = watch("variants");
  const tags = watch("tags");
  const occasions = watch("occasions");
  const selectedCollections = watch("collections");
  const active = watch("active");
  const stockValue = watch("stock");
  const threshold = watch("lowStockThreshold");
  const name = watch("name");
  const price = watch("price");
  const shortLen = (watch("shortDescription") ?? "").length;

  const topLevel = categories.filter((c) => c.parentId === null && c.kind === "regular");
  const parent = topLevel.find((c) => c.slug === category);
  const subcategories = categories.filter((c) => parent && c.parentId === parent.id);

  const totalVariantStock = (variants ?? []).reduce((s, v) => s + (Number.isFinite(v.stock) ? v.stock : 0), 0);
  const effectiveStock = variants.length ? totalVariantStock : Number.isFinite(stockValue) ? stockValue : 0;
  const state = stockState({ stock: effectiveStock, lowStockThreshold: Number.isFinite(threshold) ? threshold : 0 });

  const toggleIn = (key: "collections" | "occasions", value: string) => {
    const list = getValues(key);
    setValue(key, list.includes(value) ? list.filter((v) => v !== value) : [...list, value], { shouldDirty: true });
  };

  const addTag = () => {
    const t = tagText.trim().toLowerCase().replace(/,+$/, "");
    if (t && !tags.includes(t)) setValue("tags", [...tags, t], { shouldDirty: true });
    setTagText("");
  };

  const onSubmit = (v: ProductFormValues) => {
    const stock = v.variants.length ? v.variants.reduce((s, x) => s + x.stock, 0) : v.stock;
    const data: AdminProduct = {
      id: product?.id ?? nextId("PRD", products.items, 1000),
      createdAt: product?.createdAt ?? DEMO_TODAY,
      unitsSold: product?.unitsSold ?? 0,
      ...v,
      subcategory: v.subcategory || undefined,
      videoUrl: v.videoUrl || undefined,
      variants: v.variants.length ? v.variants : undefined,
      measurements: v.measurements.filter((m) => m.value.trim()),
      stock,
    };
    products.upsert(data);
    toast({
      title: mode === "create" ? "Product created (demo)" : "Product updated (demo)",
      description: `${data.name} was saved in this browser only.`,
    });
    router.push("/admin/products");
  };

  const onInvalid = () => toast({ title: "Please fix the highlighted fields", description: "Some required information is missing or invalid.", tone: "warning" });

  // Field arrays generate ids with crypto.randomUUID(), which must not run during prerendering.
  // Rendering the form after hydration keeps the static shell deterministic.
  if (!hydrated) return <div className="h-[32rem] animate-pulse rounded-xl bg-muted" aria-hidden />;

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem] 2xl:grid-cols-[minmax(0,1fr)_24rem]">
          {/* ------------------------------- main column ------------------------------- */}
          <div className="min-w-0 space-y-6">
            <AdminCard title="A. Basic information">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Product name" htmlFor="name" required error={errors.name?.message} className="sm:col-span-2">
                  <input
                    id="name"
                    {...register("name", {
                      onChange: (e) => {
                        if (!slugEdited) setValue("slug", slugify(e.target.value), { shouldValidate: formState.isSubmitted });
                      },
                    })}
                    aria-invalid={errors.name ? true : undefined}
                    className={adminField}
                    placeholder="e.g. Gulab Banarasi Silk Saree"
                  />
                </Field>
                <Field label="Product slug" htmlFor="slug" required error={errors.slug?.message} hint="Used in the product URL">
                  <input
                    id="slug"
                    {...register("slug", { onChange: () => setSlugEdited(true) })}
                    aria-invalid={errors.slug ? true : undefined}
                    className={adminField}
                  />
                </Field>
                <Field label="SKU" htmlFor="sku" required error={errors.sku?.message}>
                  <input id="sku" {...register("sku")} aria-invalid={errors.sku ? true : undefined} className={cn(adminField, "uppercase")} placeholder="AM-SR-1026" />
                </Field>
                <Field label="Short description" htmlFor="shortDescription" required error={errors.shortDescription?.message} aside={`${shortLen}/200`} className="sm:col-span-2">
                  <input id="shortDescription" {...register("shortDescription")} aria-invalid={errors.shortDescription ? true : undefined} className={adminField} placeholder="One line shown on product cards" />
                </Field>
                <Field label="Full description" htmlFor="description" required error={errors.description?.message} className="sm:col-span-2">
                  <textarea id="description" rows={5} {...register("description")} aria-invalid={errors.description ? true : undefined} className={adminTextarea} />
                </Field>
                <Field label="Category" htmlFor="category" required error={errors.category?.message}>
                  <NativeSelect
                    id="category"
                    {...register("category", {
                      onChange: (e) => {
                        setValue("subcategory", "");
                        setValue("measurements", switchMeasurementCategory(getValues("measurements"), e.target.value), { shouldDirty: true });
                      },
                    })}
                  >
                    {topLevel.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field label="Subcategory" htmlFor="subcategory" hint={subcategories.length ? undefined : "No subcategories for this category yet"}>
                  <NativeSelect id="subcategory" {...register("subcategory")} disabled={subcategories.length === 0}>
                    <option value="">None</option>
                    {subcategories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </NativeSelect>
                </Field>

                <fieldset className="sm:col-span-2">
                  <legend className="mb-1.5 text-[13px] font-medium">Collections</legend>
                  <div className="flex flex-wrap gap-2">
                    {collections.map((c) => {
                      const on = selectedCollections.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleIn("collections", c.id)}
                          className={cn(
                            "h-9 rounded-full border px-3.5 text-[13px] transition-colors",
                            on ? "border-brand-burgundy bg-brand-burgundy text-white" : "border-input bg-white text-foreground/80 hover:border-brand-rose",
                          )}
                        >
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <Field label="Product tags" htmlFor="tags" className="sm:col-span-2" hint="Press Enter or comma to add a tag">
                  <div className="flex flex-wrap items-center gap-2 rounded-lg border border-input bg-white p-2 focus-within:border-brand-rose focus-within:ring-2 focus-within:ring-brand-rose/20">
                    {tags.map((t) => (
                      <span key={t} className="flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs">
                        {t}
                        <button type="button" onClick={() => setValue("tags", tags.filter((x) => x !== t), { shouldDirty: true })} aria-label={`Remove tag ${t}`} className="hit-area flex h-5 w-5 items-center justify-center rounded-full hover:bg-black/10">
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    <input
                      id="tags"
                      value={tagText}
                      onChange={(e) => (e.target.value.endsWith(",") ? (setTagText(e.target.value), addTag()) : setTagText(e.target.value))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addTag();
                        }
                        if (e.key === "Backspace" && !tagText && tags.length) setValue("tags", tags.slice(0, -1), { shouldDirty: true });
                      }}
                      onBlur={addTag}
                      placeholder={tags.length ? "" : "silk, wedding, handloom…"}
                      className="h-9 min-w-24 flex-1 bg-transparent px-1 text-sm outline-none"
                    />
                  </div>
                </Field>
              </div>
            </AdminCard>

            <AdminCard title="B. Images & media" description="The first image is the main product image">
              <ProductImageUpload value={images} onChange={(next) => setValue("images", next, { shouldDirty: true, shouldValidate: formState.isSubmitted })} error={errors.images?.message} />
              <Field label="Product video URL (optional)" htmlFor="videoUrl" error={errors.videoUrl?.message} className="mt-5">
                <input id="videoUrl" {...register("videoUrl")} aria-invalid={errors.videoUrl ? true : undefined} className={adminField} placeholder="https://youtu.be/…" />
              </Field>
            </AdminCard>

            <AdminCard title="C. Pricing information">
              <PricingFields />
            </AdminCard>

            <AdminCard title="D. Product specifications">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Fabric" htmlFor="fabric" required error={errors.fabric?.message}>
                  <input id="fabric" {...register("fabric")} aria-invalid={errors.fabric ? true : undefined} className={adminField} placeholder="e.g. Banarasi Silk" />
                </Field>
                <Field label="Colour" htmlFor="colour" required error={errors.colour?.message}>
                  <input id="colour" {...register("colour")} aria-invalid={errors.colour ? true : undefined} className={adminField} placeholder="e.g. Rose Pink" />
                </Field>
                <Field label="Pattern" htmlFor="pattern">
                  <input id="pattern" {...register("pattern")} className={adminField} placeholder="e.g. Floral, Solid, Striped" />
                </Field>
                <Field label="Work type" htmlFor="workType">
                  <input id="workType" {...register("workType")} className={adminField} placeholder="e.g. Zari, Chikankari, Zardozi" />
                </Field>
                <fieldset className="sm:col-span-2">
                  <legend className="mb-1.5 text-[13px] font-medium">Occasion</legend>
                  <div className="flex flex-wrap gap-2">
                    {OCCASIONS.map((o) => {
                      const on = occasions.includes(o);
                      return (
                        <button
                          key={o}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleIn("occasions", o)}
                          className={cn("h-9 rounded-full border px-3.5 text-[13px] transition-colors", on ? "border-brand-burgundy bg-brand-burgundy text-white" : "border-input bg-white text-foreground/80 hover:border-brand-rose")}
                        >
                          {o}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                <Field label="Care instructions" htmlFor="care">
                  <input id="care" {...register("care")} className={adminField} />
                </Field>
                <Field label="Country of origin" htmlFor="origin">
                  <input id="origin" {...register("origin")} className={adminField} />
                </Field>
              </div>
            </AdminCard>

            <AdminCard title="E. Product measurements" description="Fields change with the category and are fully editable">
              <MeasurementFields category={category} />
            </AdminCard>

            <AdminCard title="Variants (optional)" description="Sizes or colourways with their own stock">
              <ProductVariants baseSku={watch("sku")} />
            </AdminCard>
          </div>

          {/* -------------------------------- side column ------------------------------- */}
          <aside className="min-w-0 space-y-6 xl:sticky xl:top-24 xl:self-start">
            <AdminCard title="Preview">
              <div className="flex gap-3">
                <span className="relative h-24 w-[4.75rem] shrink-0 overflow-hidden rounded-lg bg-muted">
                  {images[0] ? <AdminImage src={images[0]} alt="" fill sizes="76px" className="object-cover object-top" /> : <span className="flex h-full items-center justify-center px-1 text-center text-[10px] text-muted-foreground">No image</span>}
                </span>
                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-semibold">{name || "Untitled product"}</p>
                  <p className="mt-1 text-sm tabular-nums text-muted-foreground">{Number.isFinite(price) && price > 0 ? formatCurrency(price) : "—"}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <StatusBadge status={active ? "active" : "inactive"} />
                    <StatusBadge status={state} />
                  </div>
                </div>
              </div>
              {mode === "edit" && product && (
                <Link href={`/products/${product.slug}`} target="_blank" rel="noopener" className="hit-area mt-4 flex items-center gap-1.5 text-xs font-medium text-brand-burgundy hover:underline">
                  <ExternalLink className="h-3.5 w-3.5" /> View on storefront
                </Link>
              )}
            </AdminCard>

            <AdminCard title="F. Inventory">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                <Field label="Available stock" htmlFor="stock" required error={errors.stock?.message} hint={variants.length ? "Calculated from variants" : undefined}>
                  {variants.length > 0 ? (
                    <input id="stock" type="number" value={totalVariantStock} readOnly disabled className={adminField} />
                  ) : (
                    <input
                      id="stock"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      {...register("stock", { valueAsNumber: true })}
                      aria-invalid={errors.stock ? true : undefined}
                      className={adminField}
                    />
                  )}
                </Field>
                <Field label="Low stock threshold" htmlFor="lowStockThreshold" required error={errors.lowStockThreshold?.message}>
                  <input id="lowStockThreshold" type="number" inputMode="numeric" min={0} {...register("lowStockThreshold", { valueAsNumber: true })} aria-invalid={errors.lowStockThreshold ? true : undefined} className={adminField} />
                </Field>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2.5 text-sm">
                <span className="text-muted-foreground">Stock status</span>
                <StatusBadge status={state} />
              </div>
              <div className="mt-2 divide-y divide-border">
                <ToggleRow id="allowBackorders" label="Allow backorders" description="Demo setting — lets customers order when out of stock" checked={watch("allowBackorders")} onCheckedChange={(v) => setValue("allowBackorders", v, { shouldDirty: true })} />
              </div>
              <p className="mt-3 text-xs text-muted-foreground">SKU: <span className="font-medium text-foreground">{watch("sku") || "—"}</span></p>
            </AdminCard>

            <AdminCard title="G. Product visibility">
              <div className="divide-y divide-border">
                <ToggleRow id="active" label="Active" description="Inactive products are hidden from the store" checked={active} onCheckedChange={(v) => setValue("active", v, { shouldDirty: true })} />
                <ToggleRow id="isNewArrival" label="New arrival" description="Shown in New Arrivals" checked={watch("isNewArrival")} onCheckedChange={(v) => setValue("isNewArrival", v, { shouldDirty: true })} />
                <ToggleRow id="isBestSeller" label="Best seller" description="Adds the Best Seller badge" checked={watch("isBestSeller")} onCheckedChange={(v) => setValue("isBestSeller", v, { shouldDirty: true })} />
                <ToggleRow id="isFeatured" label="Featured product" description="Eligible for homepage features" checked={watch("isFeatured")} onCheckedChange={(v) => setValue("isFeatured", v, { shouldDirty: true })} />
              </div>
            </AdminCard>
          </aside>
        </div>

        {/* Sticky action bar */}
        <div className="no-print sticky bottom-0 z-20 -mx-4 mt-8 flex flex-col-reverse items-stretch gap-2 border-t border-border bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:flex-row sm:items-center sm:justify-end sm:px-6 lg:-mx-8 lg:px-8">
          {mode === "edit" && (
            <Button type="button" variant="outline" className="h-10 text-danger-fg sm:mr-auto" onClick={() => setConfirmDelete(true)}>
              <Trash2 /> Delete product
            </Button>
          )}
          <Button asChild type="button" variant="outline" className="h-10">
            <Link href="/admin/products">Cancel</Link>
          </Button>
          <Button type="submit" className="h-10 min-w-36" disabled={isSubmitting}>
            <Save /> {mode === "create" ? "Create product" : "Save changes"}
          </Button>
        </div>
      </form>

      {mode === "edit" && product && (
        <ConfirmDialog
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          tone="danger"
          title={`Delete “${product.name}”?`}
          description="This removes the product from the demo catalogue in this browser. You can restore everything with “Reset demo data”."
          confirmLabel="Delete product"
          onConfirm={() => {
            products.remove(product.id);
            toast({ title: "Product deleted (demo)", tone: "danger" });
            router.push("/admin/products");
          }}
        />
      )}
    </FormProvider>
  );
}
