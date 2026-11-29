"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { FormField, fieldClass } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { isEmail, isPhone } from "@/lib/validation";

const BUSINESS = ["Boutique / retail store", "Online reseller", "Wedding planner / stylist", "Export / distributor", "Other"];
const VOLUME = ["10 – 24 pieces", "25 – 49 pieces", "50 – 99 pieces", "100+ pieces"];
const CATEGORIES = ["Sarees", "Lehengas", "Dupattas"];

const initial = { business: "", contact: "", email: "", phone: "", city: "", type: "", volume: "", message: "" };
type Values = typeof initial;
type Errors = Partial<Record<keyof Values | "categories", string>>;

function validate(v: Values, cats: string[]): Errors {
  const e: Errors = {};
  if (v.business.trim().length < 2) e.business = "Enter your business name.";
  if (v.contact.trim().length < 2) e.contact = "Enter a contact name.";
  if (!v.email.trim()) e.email = "Enter your business email.";
  else if (!isEmail(v.email)) e.email = "That doesn't look like a valid email address.";
  if (!v.phone.trim()) e.phone = "Enter your mobile or WhatsApp number.";
  else if (!isPhone(v.phone)) e.phone = "Enter a valid 10-digit mobile number.";
  if (!v.city.trim()) e.city = "Enter your city.";
  if (!v.type) e.type = "Select your business type.";
  if (!v.volume) e.volume = "Select an approximate quantity.";
  if (cats.length === 0) e.categories = "Choose at least one category.";
  return e;
}

export function WholesaleForm() {
  const [values, setValues] = useState<Values>(initial);
  const [cats, setCats] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);

  const change = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const p = (k: keyof Values) => ({
    id: `ws-${k}`,
    name: k,
    value: values[k],
    onChange: change(k),
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `ws-${k}-error` : undefined,
    className: fieldClass,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values, cats);
    setErrors(found);
    const order = ["business", "contact", "email", "phone", "city", "type", "volume"] as const;
    const first = order.find((k) => found[k]);
    if (first) return void document.getElementById(`ws-${first}`)?.focus();
    if (found.categories) return void document.getElementById("ws-cat-0")?.focus();
    setDone(true); // Demo only — nothing is sent.
  };

  if (done) {
    return (
      <div role="status" className="border border-line bg-white p-8 text-center sm:p-12">
        <CheckCircle2 className="mx-auto h-12 w-12 text-burgundy" strokeWidth={1.3} />
        <h2 className="mt-4 font-heading text-3xl text-burgundy">Enquiry received (demo)</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/80">
          Thanks, {values.contact.split(" ")[0]}. In a live store our wholesale team would send {values.business} a
          catalogue and price list at {values.email.trim()} within one business day. Nothing was sent or saved here.
        </p>
        <button
          type="button"
          onClick={() => {
            setValues(initial);
            setCats([]);
            setDone(false);
          }}
          className="mt-6 text-xs uppercase tracking-[0.2em] text-burgundy underline underline-offset-4"
        >
          Submit another enquiry
        </button>
      </div>
    );
  }

  return (
    <form id="enquiry" onSubmit={submit} noValidate className="scroll-mt-28 border border-line bg-white p-6 sm:p-10">
      <h2 className="font-heading text-2xl text-burgundy sm:text-3xl">Wholesale enquiry</h2>
      <p className="mt-2 text-sm text-muted-ink">Frontend demo — this form isn&apos;t submitted anywhere.</p>

      <div className="mt-8 grid grid-cols-1 gap-x-5 sm:grid-cols-2">
        <FormField id="ws-business" label="Business name" error={errors.business} required>
          <input {...p("business")} autoComplete="organization" />
        </FormField>
        <FormField id="ws-contact" label="Contact person" error={errors.contact} required>
          <input {...p("contact")} autoComplete="name" />
        </FormField>
        <FormField id="ws-email" label="Business email" error={errors.email} required>
          <input {...p("email")} type="email" inputMode="email" autoComplete="email" />
        </FormField>
        <FormField id="ws-phone" label="Mobile / WhatsApp" error={errors.phone} required>
          <input {...p("phone")} type="tel" inputMode="tel" autoComplete="tel-national" />
        </FormField>
        <FormField id="ws-city" label="City" error={errors.city} required>
          <input {...p("city")} autoComplete="address-level2" />
        </FormField>
        <FormField id="ws-type" label="Business type" error={errors.type} required>
          <select {...p("type")}>
            <option value="">Select</option>
            {BUSINESS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </FormField>
        <FormField id="ws-volume" label="Estimated first order" error={errors.volume} required>
          <select {...p("volume")}>
            <option value="">Select</option>
            {VOLUME.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </FormField>

        <fieldset className="flex flex-col gap-2 sm:col-span-1">
          <legend className="mb-1.5 text-sm font-medium text-ink">
            Interested in <span className="text-destructive">*</span>
          </legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1">
            {CATEGORIES.map((c, i) => (
              <label key={c} className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm text-ink">
                <Checkbox
                  id={`ws-cat-${i}`}
                  checked={cats.includes(c)}
                  onCheckedChange={(v) => {
                    setCats((cur) => (v ? [...cur, c] : cur.filter((x) => x !== c)));
                    if (errors.categories) setErrors((er) => ({ ...er, categories: undefined }));
                  }}
                  className="data-[state=checked]:border-burgundy data-[state=checked]:bg-burgundy"
                />
                {c}
              </label>
            ))}
          </div>
          <p role={errors.categories ? "alert" : undefined} className="text-xs text-destructive">
            {errors.categories}
          </p>
        </fieldset>

        <FormField id="ws-message" label="Anything else we should know? (optional)" className="sm:col-span-2">
          <textarea {...p("message")} rows={4} className={`${fieldClass} h-auto resize-y py-3`} />
        </FormField>
      </div>

      <Button type="submit" variant="brand" size="cta" className="mt-4 w-full sm:w-auto">
        Request catalogue &amp; prices
      </Button>
    </form>
  );
}
