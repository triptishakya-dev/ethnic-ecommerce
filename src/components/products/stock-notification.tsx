"use client";

import { BellRing, CheckCircle2 } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function StockNotification({ productName }: { productName: string }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const id = useId();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = email.trim();
    if (!v) return setError("Enter your email to be notified.");
    if (!EMAIL_RE.test(v)) return setError("Please enter a valid email address.");
    setError(null);
    setDone(true); // Demo only — nothing is stored or sent.
  };

  if (done) {
    return (
      <div role="status" className="flex items-start gap-3 border border-sage bg-sage/30 p-4 text-sm">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" />
        <p>
          <span className="font-medium">You&apos;re on the list (demo).</span> In a live store we&apos;d email{" "}
          {email.trim()} when {productName} is back. Nothing was saved or sent here.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="border border-line bg-ivory p-4">
      <p className="flex items-center gap-2 text-sm font-medium text-ink">
        <BellRing className="h-4 w-4 text-rose" /> Notify me when it&apos;s back
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label htmlFor={id} className="sr-only">
          Email address
        </label>
        <input
          id={id}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          placeholder="Your email address"
          aria-invalid={Boolean(error)}
          className="h-11 min-w-0 border border-line bg-white px-3 text-base outline-none focus:border-burgundy aria-[invalid=true]:border-destructive sm:flex-1"
        />
        <Button type="submit" variant="brand" size="cta" className="h-11">
          Notify me
        </Button>
      </div>
      <p role="alert" className="mt-2 min-h-4 text-xs text-destructive">
        {error}
      </p>
      <p className="text-xs text-muted-ink">Frontend demo — no email is submitted.</p>
    </form>
  );
}
