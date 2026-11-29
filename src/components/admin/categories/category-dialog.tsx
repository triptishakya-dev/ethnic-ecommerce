"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useAdminToast } from "@/components/admin/common/admin-toast";
import { adminField, adminTextarea, Field, NativeSelect, ToggleRow } from "@/components/admin/common/form-controls";
import { ImageUpload } from "@/components/admin/common/image-upload";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { categoriesDemo } from "@/data/admin/categories";
import { productsDemo } from "@/data/admin/products";
import { useDemoCollection } from "@/hooks/use-demo-data";
import { nextId, slugify } from "@/lib/admin/demo-storage";
import { categorySchema, type CategoryFormValues } from "@/lib/admin/schemas";
import type { AdminCategoryRecord } from "@/types/admin/catalog";

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Category being edited; omit to create. */
  category?: AdminCategoryRecord | null;
  /** Pre-selected parent when adding a subcategory. */
  defaultParentId?: string | null;
}

export function CategoryDialog({ open, onOpenChange, category, defaultParentId }: CategoryDialogProps) {
  // Remount the form whenever the target changes so default values are fresh.
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] max-w-[calc(100vw-1.5rem)] overflow-y-auto sm:max-w-lg">
        {open && <CategoryForm key={category?.id ?? `new-${defaultParentId ?? "top"}`} category={category} defaultParentId={defaultParentId} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function CategoryForm({ category, defaultParentId, onDone }: { category?: AdminCategoryRecord | null; defaultParentId?: string | null; onDone: () => void }) {
  const { toast } = useAdminToast();
  const categories = useDemoCollection(categoriesDemo);
  const products = useDemoCollection(productsDemo);
  const editing = Boolean(category);
  const [slugEdited, setSlugEdited] = useState(editing);
  const [image, setImage] = useState<string | null>(category?.image ?? null);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      description: category?.description ?? "",
      parentId: category?.parentId ?? defaultParentId ?? "",
      active: category?.active ?? true,
    },
    mode: "onTouched",
  });
  const { register, handleSubmit, setValue, setError, control, formState } = form;
  const { errors } = formState;
  const active = useWatch({ control, name: "active" });

  const topLevel = categories.items.filter((c) => c.parentId === null && c.kind === "regular" && c.id !== category?.id);
  const hasChildren = category ? categories.items.some((c) => c.parentId === category.id) : false;

  const onSubmit = (v: CategoryFormValues) => {
    const taken = categories.items.find((c) => c.slug === v.slug && c.id !== category?.id);
    if (taken) return setError("slug", { message: `“${taken.name}” already uses this slug` });

    const record: AdminCategoryRecord = {
      id: category?.id ?? (v.parentId ? nextId("sub", categories.items, 0) : nextId("cat", categories.items, 0)),
      name: v.name,
      slug: v.slug,
      description: v.description,
      image,
      active: v.active,
      parentId: v.parentId || null,
      kind: category?.kind ?? "regular",
    };
    categories.upsert(record);

    // Keep products pointing at the renamed category.
    if (category && category.kind === "regular") {
      if (category.parentId === null && category.slug !== v.slug) {
        products.items.filter((p) => p.category === category.slug).forEach((p) => products.update(p.id, { category: v.slug }));
      }
      if (category.parentId !== null && category.name !== v.name) {
        products.items.filter((p) => p.subcategory === category.name).forEach((p) => products.update(p.id, { subcategory: v.name }));
      }
    }

    toast({ title: editing ? "Category updated (demo)" : "Category created (demo)", description: `${v.name} was saved in this browser only.` });
    onDone();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <DialogHeader>
        <DialogTitle>{editing ? `Edit ${category?.name}` : "Add category"}</DialogTitle>
        <DialogDescription>{category?.kind === "smart" ? "This category fills itself from products flagged as new arrivals." : "Categories and subcategories organise the catalogue."}</DialogDescription>
      </DialogHeader>

      <div className="mt-4 space-y-4">
        <Field label="Name" htmlFor="cat-name" required error={errors.name?.message}>
          <input
            id="cat-name"
            {...register("name", {
              onChange: (e) => {
                if (!slugEdited) setValue("slug", slugify(e.target.value));
              },
            })}
            aria-invalid={errors.name ? true : undefined}
            className={adminField}
            placeholder="e.g. Kurta Sets"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Slug" htmlFor="cat-slug" required error={errors.slug?.message}>
            <input id="cat-slug" {...register("slug", { onChange: () => setSlugEdited(true) })} aria-invalid={errors.slug ? true : undefined} className={adminField} />
          </Field>
          <Field label="Parent category" htmlFor="cat-parent" hint={hasChildren ? "Has subcategories, so it stays top-level" : undefined}>
            <NativeSelect id="cat-parent" {...register("parentId")} disabled={hasChildren || category?.kind === "smart"}>
              <option value="">None (top-level)</option>
              {topLevel.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
        <Field label="Description" htmlFor="cat-desc" error={errors.description?.message}>
          <textarea id="cat-desc" rows={3} {...register("description")} aria-invalid={errors.description ? true : undefined} className={adminTextarea} />
        </Field>
        <ImageUpload
          label="Category image"
          hint="Optional. Shown on the storefront category tile."
          aspectClass="aspect-[16/9]"
          value={image}
          onChange={setImage}
        />
        <div className="rounded-lg border border-border px-4">
          <ToggleRow id="cat-active" label="Active" description="Inactive categories are hidden from the store" checked={active} onCheckedChange={(v) => setValue("active", v, { shouldDirty: true })} />
        </div>
      </div>

      <DialogFooter className="mt-6 gap-2 sm:gap-2">
        <Button type="button" variant="outline" className="h-10" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" className="h-10">
          {editing ? "Save changes" : "Create category"}
        </Button>
      </DialogFooter>
    </form>
  );
}
