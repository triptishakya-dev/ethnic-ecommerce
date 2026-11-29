"use client";

import { Check, PackageSearch } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import { FormField, fieldClass } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ID_RE = /^[A-Za-z]{2,6}-\d{4,8}$/;

const STEPS = [
  { title: "Order placed", body: "We've received your order and payment confirmation." },
  { title: "Packed & quality-checked", body: "Your pieces were steamed, checked and gift-wrapped." },
  { title: "Shipped", body: "Handed to our courier partner. Tracking is live." },
  { title: "Out for delivery", body: "Your parcel is with the delivery executive today." },
  { title: "Delivered", body: "Delivered and signed for. We hope you love it!" },
];

export function TrackOrderView() {
  const params = useSearchParams();
  const initial = (params.get("id") ?? "").trim().toUpperCase();
  const [value, setValue] = useState(initial);
  const [submitted, setSubmitted] = useState<string | null>(ID_RE.test(initial) ? initial : null);
  const [error, setError] = useState<string | null>(null);
  const id = useId();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = value.trim().toUpperCase();
    if (!v) return setError("Enter your order ID.");
    if (!ID_RE.test(v)) return setError("Order IDs look like DEMO-123456.");
    setError(null);
    setSubmitted(v);
  };

  const found = submitted?.startsWith("DEMO-") ?? false;
  const stage = submitted ? Number(submitted.slice(-1)) % 5 : 0;

  return (
    <div className="mx-auto max-w-2xl">
      <form onSubmit={submit} noValidate className="border border-line bg-white p-6 sm:p-8">
        <FormField id={id} label="Order ID" error={error ?? undefined} hint="Find it in your confirmation. Demo IDs start with DEMO-, e.g. DEMO-123456." required>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id={id}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError(null);
              }}
              placeholder="DEMO-123456"
              autoComplete="off"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : `${id}-hint`}
              className={cn(fieldClass, "uppercase tracking-wider")}
            />
            <Button type="submit" variant="brand" size="cta" className="shrink-0">
              Track order
            </Button>
          </div>
        </FormField>
      </form>

      {submitted && !found && (
        <div role="status" className="mt-8 border border-line bg-ivory p-8 text-center">
          <PackageSearch className="mx-auto h-10 w-10 text-rose" strokeWidth={1.3} />
          <h2 className="mt-3 font-heading text-2xl text-burgundy">We couldn&apos;t find {submitted}</h2>
          <p className="mt-2 text-sm text-ink/75">
            This is a demo — only IDs starting with <strong>DEMO-</strong> (like the one shown after a demo checkout)
            return a timeline. Need help with a real order?{" "}
            <Link href="/contact" className="font-medium text-burgundy underline underline-offset-4">
              Contact us
            </Link>
            .
          </p>
        </div>
      )}

      {submitted && found && (
        <section aria-labelledby="track-title" className="mt-8 border border-line bg-white p-6 sm:p-10">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-dark">Demo tracking</p>
          <h2 id="track-title" className="mt-2 font-heading text-3xl text-burgundy">
            {submitted}
          </h2>
          <p className="mt-1 text-sm text-muted-ink">
            Status: <span className="font-medium text-ink">{STEPS[stage].title}</span> · Courier: Demo Express · AWB
            DEMO00{submitted.slice(-4)}
          </p>

          <ol className="mt-8">
            {STEPS.map((s, i) => {
              const done = i <= stage;
              const current = i === stage;
              return (
                <li key={s.title} className="relative flex gap-4 pb-8 last:pb-0">
                  {i < STEPS.length - 1 && (
                    <span
                      aria-hidden
                      className={cn("absolute left-[15px] top-8 h-[calc(100%-2rem)] w-px", i < stage ? "bg-burgundy" : "bg-line")}
                    />
                  )}
                  <span
                    className={cn(
                      "z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs",
                      done ? "border-burgundy bg-burgundy text-white" : "border-line bg-white text-muted-ink",
                      current && "ring-4 ring-rose/25",
                    )}
                  >
                    {done ? <Check className="h-4 w-4" /> : i + 1}
                  </span>
                  <div className={cn(!done && "opacity-60")}>
                    <p className="font-medium text-ink">
                      {s.title}
                      {current && <span className="ml-2 rounded-full bg-sage px-2 py-0.5 text-[10px] uppercase tracking-wider text-ink">Current</span>}
                    </p>
                    <p className="mt-0.5 text-sm text-ink/70">{s.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="mt-8 border-t border-line pt-4 text-xs text-muted-ink">
            Demo data: the status is generated from the order ID and isn&apos;t connected to any courier.
          </p>
        </section>
      )}
    </div>
  );
}
