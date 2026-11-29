"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { adminField, Field, ToggleRow } from "@/components/admin/common/form-controls";
import { ImageUpload } from "@/components/admin/common/image-upload";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { AdminBanner } from "@/types/admin/marketing";

const schema = z.object({
  title: z.string().trim().min(3, "Enter at least 3 characters").max(60, "Keep the headline under 60 characters"),
  subtitle: z.string().trim().max(120, "Keep the subtitle under 120 characters"),
  ctaLabel: z.string().trim().min(2, "Add button text").max(24, "Keep it under 24 characters"),
  ctaHref: z.string().trim().regex(/^(\/|https?:\/\/)\S*$/, "Use a path like /category/sarees or a full https:// link"),
  active: z.boolean(),
});
type Values = z.infer<typeof schema>;

interface BannerDialogProps {
  state: { banner?: AdminBanner } | null;
  onClose: () => void;
  onSave: (data: Omit<AdminBanner, "id" | "order">, id?: string) => void;
}

export function BannerDialog({ state, onClose, onSave }: BannerDialogProps) {
  return (
    <Dialog open={Boolean(state)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[92dvh] max-w-[calc(100vw-2rem)] overflow-y-auto sm:max-w-2xl">
        {state && <BannerForm key={state.banner?.id ?? "new"} banner={state.banner} onClose={onClose} onSave={onSave} />}
      </DialogContent>
    </Dialog>
  );
}

function BannerForm({ banner, onClose, onSave }: { banner?: AdminBanner } & Omit<BannerDialogProps, "state">) {
  const [desktop, setDesktop] = useState<string | null>(banner?.desktopImage ?? null);
  const [mobile, setMobile] = useState<string | null>(banner?.mobileImage ?? null);
  const [imageError, setImageError] = useState<string | null>(null);

  const { register, handleSubmit, setValue, control, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: banner?.title ?? "", subtitle: banner?.subtitle ?? "", ctaLabel: banner?.ctaLabel ?? "Shop now", ctaHref: banner?.ctaHref ?? "/category/all", active: banner?.active ?? true },
  });
  const { errors } = formState;
  const active = useWatch({ control, name: "active" });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => {
        if (!desktop) return setImageError("Add a desktop image — it is also used on mobile when no mobile image is set.");
        onSave({ ...v, desktopImage: desktop, mobileImage: mobile }, banner?.id);
        onClose();
      })}
    >
      <DialogHeader>
        <DialogTitle>{banner ? "Edit banner" : "Add banner"}</DialogTitle>
        <DialogDescription>Images are read in your browser only — nothing is uploaded anywhere.</DialogDescription>
      </DialogHeader>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Headline" htmlFor="bn-title" required error={errors.title?.message} className="sm:col-span-2">
          <input id="bn-title" {...register("title")} aria-invalid={errors.title ? true : undefined} className={adminField} />
        </Field>
        <Field label="Subtitle" htmlFor="bn-sub" error={errors.subtitle?.message} className="sm:col-span-2">
          <input id="bn-sub" {...register("subtitle")} aria-invalid={errors.subtitle ? true : undefined} className={adminField} />
        </Field>
        <Field label="Button text" htmlFor="bn-cta" required error={errors.ctaLabel?.message}>
          <input id="bn-cta" {...register("ctaLabel")} aria-invalid={errors.ctaLabel ? true : undefined} className={adminField} />
        </Field>
        <Field label="Button link" htmlFor="bn-href" required error={errors.ctaHref?.message}>
          <input id="bn-href" {...register("ctaHref")} aria-invalid={errors.ctaHref ? true : undefined} className={adminField} />
        </Field>

        <div className="sm:col-span-2">
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <ImageUpload
              label="Desktop image"
              value={desktop}
              onChange={(v) => {
                setDesktop(v);
                if (v) setImageError(null);
              }}
              hint="Wide image, about 8:3"
              aspectClass="aspect-[8/3]"
            />
            <ImageUpload label="Mobile image (optional)" value={mobile} onChange={setMobile} hint="Portrait, about 4:5" aspectClass="aspect-[4/5]" />
          </div>
          {imageError && (
            <p role="alert" className="mt-1.5 text-xs text-danger-fg">
              {imageError}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <ToggleRow id="bn-active" label="Show on homepage" description="Inactive banners stay saved but are hidden." checked={active} onCheckedChange={(v) => setValue("active", v)} />
        </div>
      </div>

      <DialogFooter className="mt-6 gap-2 sm:gap-2">
        <Button type="button" variant="outline" className="h-10" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" className="h-10">
          {banner ? "Save banner" : "Add banner"}
        </Button>
      </DialogFooter>
    </form>
  );
}
