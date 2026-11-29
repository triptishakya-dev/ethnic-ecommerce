"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { FormField, fieldClass } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import { isEmail, isPhone } from "@/lib/validation";

const TOPICS = ["Order help", "Product question", "Styling advice", "Returns & exchanges", "Something else"];
const initial = { name: "", email: "", phone: "", topic: "", message: "" };
type Values = typeof initial;
type Errors = Partial<Record<keyof Values, string>>;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!v.email.trim()) e.email = "Please enter your email address.";
  else if (!isEmail(v.email)) e.email = "That doesn't look like a valid email address.";
  if (v.phone.trim() && !isPhone(v.phone)) e.phone = "Enter a valid 10-digit mobile number, or leave it blank.";
  if (!v.topic) e.topic = "Choose a topic.";
  if (v.message.trim().length < 10) e.message = "Tell us a little more (at least 10 characters).";
  return e;
}

export function ContactForm() {
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);

  const change = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const p = (k: keyof Values) => ({
    id: `ct-${k}`,
    name: k,
    value: values[k],
    onChange: change(k),
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `ct-${k}-error` : undefined,
    className: fieldClass,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = (["name", "email", "phone", "topic", "message"] as const).find((k) => found[k]);
    if (first) return void document.getElementById(`ct-${first}`)?.focus();
    setDone(true); // Demo only — nothing is sent.
  };

  if (done) {
    return (
      <div role="status" className="flex h-full flex-col items-center justify-center border border-line bg-white p-8 text-center sm:p-12">
        <CheckCircle2 className="h-12 w-12 text-burgundy" strokeWidth={1.3} />
        <h2 className="mt-4 font-heading text-3xl text-burgundy">Message received (demo)</h2>
        <p className="mt-3 max-w-sm text-sm text-ink/80">
          Thanks, {values.name.split(" ")[0]}. In a live store our team would reply to {values.email.trim()} within a few
          hours. Nothing was sent or saved here.
        </p>
        <button
          type="button"
          onClick={() => {
            setValues(initial);
            setDone(false);
          }}
          className="mt-6 text-xs uppercase tracking-[0.2em] text-burgundy underline underline-offset-4"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="border border-line bg-white p-6 sm:p-10">
      <h2 className="font-heading text-2xl text-burgundy sm:text-3xl">Send us a message</h2>
      <p className="mt-2 text-sm text-muted-ink">Frontend demo — your message isn&apos;t submitted anywhere.</p>
      <div className="mt-8 grid grid-cols-1 gap-x-5 sm:grid-cols-2">
        <FormField id="ct-name" label="Full name" error={errors.name} required>
          <input {...p("name")} autoComplete="name" />
        </FormField>
        <FormField id="ct-email" label="Email" error={errors.email} required>
          <input {...p("email")} type="email" inputMode="email" autoComplete="email" />
        </FormField>
        <FormField id="ct-phone" label="Mobile (optional)" error={errors.phone}>
          <input {...p("phone")} type="tel" inputMode="tel" autoComplete="tel-national" />
        </FormField>
        <FormField id="ct-topic" label="Topic" error={errors.topic} required>
          <select {...p("topic")}>
            <option value="">Select a topic</option>
            {TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </FormField>
        <FormField id="ct-message" label="Message" error={errors.message} required className="sm:col-span-2">
          <textarea {...p("message")} rows={5} className={`${fieldClass} h-auto resize-y py-3`} />
        </FormField>
      </div>
      <Button type="submit" variant="brand" size="cta" className="mt-4 w-full sm:w-auto">
        Send message
      </Button>
    </form>
  );
}
