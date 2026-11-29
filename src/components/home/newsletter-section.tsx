"use client";

import { CheckCircle2 } from "lucide-react";
import { useId, useState } from "react";
import { Container } from "@/components/common/container";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/language-context";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function NewsletterSection() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const inputId = useId();
  const errorId = useId();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!value) return setError("Please enter your email address.");
    if (!EMAIL_RE.test(value)) return setError("That doesn't look like a valid email address.");
    setError(null);
    setDone(true); // Frontend demo only — nothing is sent anywhere.
  };

  return (
    <section className="bg-burgundy py-16 text-white sm:py-24">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.32em] text-sage">Stay in the loop</p>
          <h2 className="mt-3 font-heading text-3xl sm:text-4xl lg:text-5xl">{t("newsletter.title")}</h2>
          <p className="mx-auto mt-4 max-w-md text-[15px] text-white/75">{t("newsletter.body")}</p>

          {done ? (
            <div
              role="status"
              className="mx-auto mt-9 flex max-w-md flex-col items-center gap-3 border border-white/20 bg-white/5 px-6 py-8"
            >
              <CheckCircle2 className="h-9 w-9 text-sage" strokeWidth={1.4} />
              <p className="font-heading text-2xl">Thank you!</p>
              <p className="text-sm text-white/75">
                Demo only: <span className="font-medium text-white">{email.trim()}</span> was not saved or sent
                anywhere. In a live store, you&apos;d now be on the list.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDone(false);
                  setEmail("");
                }}
                className="mt-1 text-xs uppercase tracking-[0.2em] text-sage underline underline-offset-4 hover:text-white"
              >
                Try another email
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mx-auto mt-9 max-w-xl">
              <div className="flex flex-col gap-3 sm:flex-row">
                <label htmlFor={inputId} className="sr-only">
                  Email address
                </label>
                <input
                  id={inputId}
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
                  aria-describedby={error ? errorId : undefined}
                  className="h-12 min-w-0 sm:flex-1 border border-white/30 bg-white/10 px-4 text-base text-white outline-none transition-colors placeholder:text-white/70 focus:border-white aria-[invalid=true]:border-pink-300"
                />
                <Button type="submit" variant="brand-light" size="cta">
                  {t("common.subscribe")}
                </Button>
              </div>
              <p id={errorId} role="alert" className="mt-3 min-h-5 text-left text-sm text-pink-200">
                {error}
              </p>
              <p className="mt-1 text-xs text-white/70">Frontend demo — no email is actually submitted.</p>
            </form>
          )}
        </div>
      </Container>
    </section>
  );
}
