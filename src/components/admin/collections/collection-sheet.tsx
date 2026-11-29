"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Star } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { AdminImage } from "@/components/admin/common/admin-image";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { adminField, adminTextarea, Field, ToggleRow } from "@/components/admin/common/form-controls";
import { ImageUpload } from "@/components/admin/common/image-upload";
import { SearchInput } from "@/components/admin/common/search-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { collectionsDemo } from "@/data/admin/collections";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { slugify } from "@/lib/admin/demo-storage";
import { formatCurrency } from "@/lib/admin/format-currency";
import { collectionSchema, type CollectionFormValues } from "@/lib/admin/schemas";
import type { AdminCollection } from "@/types/admin/catalog";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collection?: AdminCollection | null;
}

export function CollectionSheet({ open, onOpenChange, collection }: Props) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-2xl">
        {open && <CollectionForm key={collection?.id ?? "new"} collection={collection} onDone={() => onOpenChange(false)} />}
      </SheetContent>
    </Sheet>
  );
}

function CollectionForm({ collection, onDone }: { collection?: AdminCollection | null; onDone: () => void }) {
  const { toast } = useAdminToast();
  const collections = useDemoCollection(collectionsDemo);
  const products = useDemoCollection(productsDemo);
  const editing = Boolean(collection);

  const [slugEdited, setSlugEdited] = useState(editing);
  const [image, setImage] = useState<string | null>(collection?.image ?? null);
  const [query, setQuery] = useState("");
  const [members, setMembers] = useState<string[]>(() => (collection ? products.items.filter((p) => p.collections.includes(collection.id)).map((p) => p.id) : []));

  const nextOrder = Math.max(0, ...collections.items.map((c) => c.order)) + 1;
  const form = useForm<CollectionFormValues>({
    resolver: zodResolver(collectionSchema),
    defaultValues: {
      name: collection?.name ?? "",
      slug: collection?.slug ?? "",
      description: collection?.description ?? "",
      order: collection?.order ?? nextOrder,
      featured: collection?.featured ?? false,
      active: collection?.active ?? true,
    },
    mode: "onTouched",
  });
  const { register, handleSubmit, setValue, setError, control, formState } = form;
  const { errors } = formState;
  const [name, description, featured, active] = useWatch({ control, name: ["name", "description", "featured", "active"] });

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.items.filter((p) => !q || `${p.name} ${p.sku}`.toLowerCase().includes(q));
  }, [products.items, query]);

  const toggle = (id: string) => setMembers((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  const onSubmit = (v: CollectionFormValues) => {
    const clash = collections.items.find((c) => c.slug === v.slug && c.id !== collection?.id);
    if (clash) return setError("slug", { message: `“${clash.name}” already uses this slug` });

    let id = collection?.id ?? (slugify(v.name) || v.slug);
    if (!collection) {
      const base = id;
      let n = 2;
      while (collections.items.some((c) => c.id === id)) id = `${base}-${n++}`;
    }
    const record: AdminCollection = { id, name: v.name, slug: v.slug, description: v.description, image, featured: v.featured, active: v.active, order: v.order };
    collections.upsert(record);

    // Apply membership changes to the products themselves.
    products.items.forEach((p) => {
      const inList = p.collections.includes(id);
      const shouldBe = members.includes(p.id);
      if (shouldBe && !inList) products.update(p.id, { collections: [...p.collections, id] });
      if (!shouldBe && inList) products.update(p.id, { collections: p.collections.filter((c) => c !== id) });
    });

    toast({ title: editing ? "Collection updated (demo)" : "Collection created (demo)", description: `${v.name} · ${members.length} products` });
    onDone();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
      <SheetHeader className="border-b border-border px-5 py-4 text-left">
        <SheetTitle>{editing ? `Edit ${collection?.name}` : "Add collection"}</SheetTitle>
        <SheetDescription>Details, products and a live storefront preview.</SheetDescription>
      </SheetHeader>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
        {/* Preview */}
        <div>
          <p className="mb-2 text-[13px] font-medium">Storefront preview</p>
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-muted">
            {image ? <AdminImage src={image} alt="" fill sizes="600px" className="object-cover object-top" /> : <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No image selected</div>}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            {featured && (
              <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-burgundy">
                <Star className="h-3 w-3 fill-brand-burgundy" /> Featured
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <p className="text-xl font-semibold">{name || "Collection name"}</p>
              <p className="mt-0.5 line-clamp-2 text-xs text-white/85">{description || "A short description appears here."}</p>
              <p className="mt-2 text-[11px] uppercase tracking-wider text-white/80">{members.length} pieces{active ? "" : " · hidden"}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Collection name" htmlFor="col-name" required error={errors.name?.message} className="sm:col-span-2">
            <input
              id="col-name"
              {...register("name", { onChange: (e) => !slugEdited && setValue("slug", slugify(e.target.value)) })}
              aria-invalid={errors.name ? true : undefined}
              className={adminField}
              placeholder="e.g. Monsoon Edit"
            />
          </Field>
          <Field label="Slug" htmlFor="col-slug" required error={errors.slug?.message}>
            <input id="col-slug" {...register("slug", { onChange: () => setSlugEdited(true) })} aria-invalid={errors.slug ? true : undefined} className={adminField} />
          </Field>
          <Field label="Display order" htmlFor="col-order" required error={errors.order?.message} hint="1 appears first">
            <input id="col-order" type="number" inputMode="numeric" min={1} {...register("order", { valueAsNumber: true })} aria-invalid={errors.order ? true : undefined} className={adminField} />
          </Field>
          <Field label="Description" htmlFor="col-desc" required error={errors.description?.message} className="sm:col-span-2">
            <textarea id="col-desc" rows={3} {...register("description")} aria-invalid={errors.description ? true : undefined} className={adminTextarea} />
          </Field>
        </div>

        <ImageUpload label="Collection image" aspectClass="aspect-[16/9]" value={image} onChange={setImage} hint="Local preview only — nothing is uploaded." />

        <div className="divide-y divide-border rounded-lg border border-border px-4">
          <ToggleRow id="col-featured" label="Featured" description="Eligible for the homepage featured collections" checked={featured} onCheckedChange={(v) => setValue("featured", v, { shouldDirty: true })} />
          <ToggleRow id="col-active" label="Active" description="Inactive collections are hidden from the store" checked={active} onCheckedChange={(v) => setValue("active", v, { shouldDirty: true })} />
        </div>

        {/* Product picker */}
        <section aria-labelledby="col-products">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 id="col-products" className="text-[13px] font-medium">
              Associated products <span className="text-muted-foreground">({members.length} selected)</span>
            </h3>
            <div className="flex gap-1">
              <Button type="button" variant="ghost" size="sm" className="h-8 text-xs" onClick={() => setMembers(Array.from(new Set([...members, ...visible.map((p) => p.id)])))}>
                Select shown
              </Button>
              <Button type="button" variant="ghost" size="sm" className="h-8 text-xs" onClick={() => setMembers([])}>
                Clear
              </Button>
            </div>
          </div>
          <SearchInput value={query} onChange={setQuery} placeholder="Search products…" label="Search products" />
          <ul className="mt-3 max-h-80 divide-y divide-border overflow-y-auto rounded-lg border border-border">
            {visible.map((p) => (
              <li key={p.id}>
                <label className="flex min-h-14 cursor-pointer items-center gap-3 px-3 py-2 hover:bg-muted/50">
                  <Checkbox checked={members.includes(p.id)} onCheckedChange={() => toggle(p.id)} className="data-[state=checked]:border-brand-burgundy data-[state=checked]:bg-brand-burgundy" />
                  <span className="relative h-11 w-9 shrink-0 overflow-hidden rounded-md bg-muted">
                    <AdminImage src={p.images[0]} alt="" fill sizes="36px" className="object-cover object-top" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{p.name}</span>
                    <span className="block text-xs text-muted-foreground">{p.sku}</span>
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">{formatCurrency(p.price)}</span>
                </label>
              </li>
            ))}
            {visible.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted-foreground">No products match “{query}”.</li>}
          </ul>
        </section>
      </div>

      <SheetFooter className="flex-row justify-end gap-2 border-t border-border bg-white px-5 py-3">
        <Button type="button" variant="outline" className="h-10" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" className="h-10">
          {editing ? "Save changes" : "Create collection"}
        </Button>
      </SheetFooter>
    </form>
  );
}
