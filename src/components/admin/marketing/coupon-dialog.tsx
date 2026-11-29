"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { adminField, Field, NativeSelect, ToggleRow } from "@/components/admin/common/form-controls";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DEMO_TODAY } from "@/lib/admin/constants";
import type { AdminCoupon } from "@/types/admin/marketing";

const optionalNumber = (label: string, opts: { int?: boolean; min?: number } = {}) =>
  z.string().refine((v) => {
    if (v.trim() === "") return true;
    const n = Number(v);
    return Number.isFinite(n) && n >= (opts.min ?? 0) && (!opts.int || Number.isInteger(n));
  }, `${label} must be ${opts.int ? "a whole number" : "a number"} of at least ${opts.min ?? 0}`);

const schema = z
  .object({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{4,20}$/, "Use 4–20 letters or numbers, no spaces"),
    description: z.string().trim().min(5, "Add a short description (5+ characters)").max(120, "Keep it under 120 characters"),
    type: z.enum(["percent", "flat"]),
    value: z.number({ error: "Enter a value" }).positive("Must be above 0"),
    minSubtotal: optionalNumber("Minimum order"),
    maxDiscount: optionalNumber("Maximum discount", { min: 1 }),
    usageLimit: optionalNumber("Usage limit", { int: true, min: 1 }),
    startsAt: z.string().min(1, "Choose a start date"),
    endsAt: z.string().min(1, "Choose an end date"),
    active: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.type === "percent" && v.value > 100) ctx.addIssue({ code: "custom", path: ["value"], message: "A percentage can't exceed 100" });
    if (v.startsAt && v.endsAt && v.endsAt < v.startsAt) ctx.addIssue({ code: "custom", path: ["endsAt"], message: "End date must be on or after the start date" });
  });
type Values = z.infer<typeof schema>;

interface CouponDialogProps {
  /** `null` closed, `{}` new, `{ coupon }` edit. */
  state: { coupon?: AdminCoupon } | null;
  existing: AdminCoupon[];
  onClose: () => void;
  onSave: (coupon: Omit<AdminCoupon, "id">, id?: string) => void;
}

export function CouponDialog({ state, existing, onClose, onSave }: CouponDialogProps) {
  return (
    <Dialog open={Boolean(state)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[92dvh] max-w-[calc(100vw-2rem)] overflow-y-auto sm:max-w-xl">
        {state && <CouponForm key={state.coupon?.id ?? "new"} coupon={state.coupon} existing={existing} onClose={onClose} onSave={onSave} />}
      </DialogContent>
    </Dialog>
  );
}

function CouponForm({ coupon, existing, onClose, onSave }: { coupon?: AdminCoupon } & Omit<CouponDialogProps, "state">) {
  const { register, handleSubmit, setError, setValue, control, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: coupon?.code ?? "",
      description: coupon?.description ?? "",
      type: coupon?.type ?? "percent",
      value: coupon?.value ?? 10,
      minSubtotal: coupon?.minSubtotal?.toString() ?? "",
      maxDiscount: coupon?.maxDiscount?.toString() ?? "",
      usageLimit: coupon?.usageLimit?.toString() ?? "",
      startsAt: coupon?.startsAt ?? DEMO_TODAY,
      endsAt: coupon?.endsAt ?? "2026-12-31",
      active: coupon?.active ?? true,
    },
  });
  const { errors } = formState;
  const [type, active] = useWatch({ control, name: ["type", "active"] });
  const num = (s: string) => (s.trim() === "" ? undefined : Number(s));

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => {
        if (existing.some((c) => c.code === v.code && c.id !== coupon?.id)) return setError("code", { message: "This code already exists" });
        onSave(
          {
            code: v.code,
            description: v.description,
            type: v.type,
            value: v.value,
            minSubtotal: num(v.minSubtotal),
            maxDiscount: v.type === "percent" ? num(v.maxDiscount) : undefined,
            usageLimit: num(v.usageLimit),
            startsAt: v.startsAt,
            endsAt: v.endsAt,
            active: v.active,
          },
          coupon?.id,
        );
        onClose();
      })}
    >
      <DialogHeader>
        <DialogTitle>{coupon ? `Edit ${coupon.code}` : "Create coupon"}</DialogTitle>
        <DialogDescription>Coupons are demo data — nothing is applied to a real checkout.</DialogDescription>
      </DialogHeader>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Coupon code" htmlFor="cp-code" required error={errors.code?.message} className="sm:col-span-2">
          <input id="cp-code" {...register("code", { onChange: (e) => setValue("code", e.target.value.toUpperCase()) })} autoCapitalize="characters" autoComplete="off" aria-invalid={errors.code ? true : undefined} className={`${adminField} uppercase tracking-wide`} placeholder="e.g. FESTIVE15" />
        </Field>
        <Field label="Description" htmlFor="cp-desc" required error={errors.description?.message} className="sm:col-span-2">
          <input id="cp-desc" {...register("description")} aria-invalid={errors.description ? true : undefined} className={adminField} />
        </Field>
        <Field label="Discount type" htmlFor="cp-type">
          <NativeSelect id="cp-type" {...register("type")}>
            <option value="percent">Percentage (%)</option>
            <option value="flat">Flat amount (₹)</option>
          </NativeSelect>
        </Field>
        <Field label={type === "percent" ? "Percentage" : "Amount (₹)"} htmlFor="cp-value" required error={errors.value?.message}>
          <input id="cp-value" type="number" inputMode="decimal" step="any" {...register("value", { valueAsNumber: true })} aria-invalid={errors.value ? true : undefined} className={adminField} />
        </Field>
        <Field label="Minimum order (₹)" htmlFor="cp-min" error={errors.minSubtotal?.message} hint="Leave empty for no minimum">
          <input id="cp-min" type="number" inputMode="numeric" min={0} {...register("minSubtotal")} aria-invalid={errors.minSubtotal ? true : undefined} className={adminField} />
        </Field>
        {type === "percent" && (
          <Field label="Maximum discount (₹)" htmlFor="cp-max" error={errors.maxDiscount?.message} hint="Leave empty for no cap">
            <input id="cp-max" type="number" inputMode="numeric" min={1} {...register("maxDiscount")} aria-invalid={errors.maxDiscount ? true : undefined} className={adminField} />
          </Field>
        )}
        <Field label="Usage limit" htmlFor="cp-limit" error={errors.usageLimit?.message} hint="Leave empty for unlimited">
          <input id="cp-limit" type="number" inputMode="numeric" min={1} {...register("usageLimit")} aria-invalid={errors.usageLimit ? true : undefined} className={adminField} />
        </Field>
        <Field label="Starts" htmlFor="cp-start" required error={errors.startsAt?.message}>
          <input id="cp-start" type="date" {...register("startsAt")} className={adminField} />
        </Field>
        <Field label="Ends" htmlFor="cp-end" required error={errors.endsAt?.message}>
          <input id="cp-end" type="date" {...register("endsAt")} aria-invalid={errors.endsAt ? true : undefined} className={adminField} />
        </Field>
        <div className="sm:col-span-2">
          <ToggleRow id="cp-active" label="Active" description="Turn off to pause the coupon without deleting it." checked={active} onCheckedChange={(v) => setValue("active", v)} />
        </div>
      </div>

      <DialogFooter className="mt-6 gap-2 sm:gap-2">
        <Button type="button" variant="outline" className="h-10" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" className="h-10">
          {coupon ? "Save coupon" : "Create coupon"}
        </Button>
      </DialogFooter>
    </form>
  );
}
