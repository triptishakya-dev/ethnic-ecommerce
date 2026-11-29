"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { adminField, adminTextarea, Field, NativeSelect, ToggleRow } from "@/components/admin/common/form-controls";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DEMO_TODAY } from "@/lib/admin/constants";
import type { AdminOffer } from "@/types/admin/marketing";

const schema = z
  .object({
    name: z.string().trim().min(3, "Enter at least 3 characters").max(60, "Keep the name under 60 characters"),
    description: z.string().trim().min(5, "Add a short description (5+ characters)").max(160, "Keep it under 160 characters"),
    kind: z.enum(["percent", "flat", "free-shipping"]),
    value: z.number({ error: "Enter a value" }).min(0, "Can't be negative"),
    appliesTo: z.string().min(1, "Choose what it applies to"),
    badge: z.string().trim().min(2, "Add badge text").max(24, "Keep the badge under 24 characters"),
    startsAt: z.string().min(1, "Choose a start date"),
    endsAt: z.string().min(1, "Choose an end date"),
    active: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.kind !== "free-shipping" && v.value <= 0) ctx.addIssue({ code: "custom", path: ["value"], message: "Must be above 0" });
    if (v.kind === "percent" && v.value > 100) ctx.addIssue({ code: "custom", path: ["value"], message: "A percentage can't exceed 100" });
    if (v.startsAt && v.endsAt && v.endsAt < v.startsAt) ctx.addIssue({ code: "custom", path: ["endsAt"], message: "End date must be on or after the start date" });
  });
type Values = z.infer<typeof schema>;

export interface AppliesOption {
  value: string;
  label: string;
}

interface OfferDialogProps {
  state: { offer?: AdminOffer } | null;
  options: AppliesOption[];
  onClose: () => void;
  onSave: (offer: Omit<AdminOffer, "id">, id?: string) => void;
}

export function OfferDialog({ state, options, onClose, onSave }: OfferDialogProps) {
  return (
    <Dialog open={Boolean(state)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[92dvh] max-w-[calc(100vw-2rem)] overflow-y-auto sm:max-w-xl">
        {state && <OfferForm key={state.offer?.id ?? "new"} offer={state.offer} options={options} onClose={onClose} onSave={onSave} />}
      </DialogContent>
    </Dialog>
  );
}

function OfferForm({ offer, options, onClose, onSave }: { offer?: AdminOffer } & Omit<OfferDialogProps, "state">) {
  const { register, handleSubmit, setValue, control, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: offer?.name ?? "",
      description: offer?.description ?? "",
      kind: offer?.kind ?? "percent",
      value: offer?.value ?? 10,
      appliesTo: offer?.appliesTo ?? "all",
      badge: offer?.badge ?? "",
      startsAt: offer?.startsAt ?? DEMO_TODAY,
      endsAt: offer?.endsAt ?? "2026-12-31",
      active: offer?.active ?? true,
    },
  });
  const { errors } = formState;
  const [kind, active] = useWatch({ control, name: ["kind", "active"] });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) => {
        onSave({ ...v, value: v.kind === "free-shipping" ? 0 : v.value }, offer?.id);
        onClose();
      })}
    >
      <DialogHeader>
        <DialogTitle>{offer ? "Edit offer" : "Create offer"}</DialogTitle>
        <DialogDescription>Promotional offers apply automatically, without a code. Demo data only.</DialogDescription>
      </DialogHeader>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Offer name" htmlFor="of-name" required error={errors.name?.message}>
          <input id="of-name" {...register("name")} aria-invalid={errors.name ? true : undefined} className={adminField} />
        </Field>
        <Field label="Badge text" htmlFor="of-badge" required error={errors.badge?.message} hint="Shown on product cards">
          <input id="of-badge" {...register("badge")} aria-invalid={errors.badge ? true : undefined} className={adminField} />
        </Field>
        <Field label="Description" htmlFor="of-desc" required error={errors.description?.message} className="sm:col-span-2">
          <textarea id="of-desc" rows={2} {...register("description")} aria-invalid={errors.description ? true : undefined} className={adminTextarea} />
        </Field>
        <Field label="Offer type" htmlFor="of-kind">
          <NativeSelect id="of-kind" {...register("kind")}>
            <option value="percent">Percentage off</option>
            <option value="flat">Flat amount off</option>
            <option value="free-shipping">Free shipping</option>
          </NativeSelect>
        </Field>
        {kind !== "free-shipping" && (
          <Field label={kind === "percent" ? "Percentage" : "Amount (₹)"} htmlFor="of-value" required error={errors.value?.message}>
            <input id="of-value" type="number" inputMode="decimal" step="any" {...register("value", { valueAsNumber: true })} aria-invalid={errors.value ? true : undefined} className={adminField} />
          </Field>
        )}
        <Field label="Applies to" htmlFor="of-applies" error={errors.appliesTo?.message}>
          <NativeSelect id="of-applies" {...register("appliesTo")}>
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Starts" htmlFor="of-start" required error={errors.startsAt?.message}>
          <input id="of-start" type="date" {...register("startsAt")} className={adminField} />
        </Field>
        <Field label="Ends" htmlFor="of-end" required error={errors.endsAt?.message}>
          <input id="of-end" type="date" {...register("endsAt")} aria-invalid={errors.endsAt ? true : undefined} className={adminField} />
        </Field>
        <div className="sm:col-span-2">
          <ToggleRow id="of-active" label="Active" description="Turn off to pause the offer." checked={active} onCheckedChange={(v) => setValue("active", v)} />
        </div>
      </div>
      <DialogFooter className="mt-6 gap-2 sm:gap-2">
        <Button type="button" variant="outline" className="h-10" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" className="h-10">
          {offer ? "Save offer" : "Create offer"}
        </Button>
      </DialogFooter>
    </form>
  );
}
