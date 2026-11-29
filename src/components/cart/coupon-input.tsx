"use client";

import { Check, Tag, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { coupons } from "@/data/offers";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";

export function CouponInput({ className }: { className?: string }) {
  const cart = useCart();
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  const apply = (e?: React.FormEvent, override?: string) => {
    e?.preventDefault();
    const result = cart.applyCoupon(override ?? code);
    if (result.ok) {
      setMessage({ ok: true, text: `${result.coupon.code} applied — ${result.coupon.description}.` });
      setCode("");
    } else {
      setMessage({ ok: false, text: result.message });
    }
  };

  return (
    <div className={className}>
      <p className="flex items-center gap-2 text-sm font-medium text-ink">
        <Tag className="h-4 w-4 text-rose" strokeWidth={1.6} /> Have a coupon?
      </p>

      {cart.coupon ? (
        <div className="mt-3 flex items-center justify-between gap-3 border border-sage bg-sage/30 px-4 py-3" role="status">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-semibold tracking-wider text-burgundy">
              <Check className="h-4 w-4" /> {cart.coupon.code}
            </p>
            <p className="mt-0.5 text-xs text-ink/70">
              You&apos;re saving {formatPrice(cart.couponDiscount)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              cart.removeCoupon();
              setMessage(null);
            }}
            aria-label={`Remove coupon ${cart.coupon.code}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink/70 hover:bg-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <>
          <form onSubmit={apply} className="mt-3 flex gap-2" noValidate>
            <label htmlFor={id} className="sr-only">
              Coupon code
            </label>
            <input
              ref={inputRef}
              id={id}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                if (message) setMessage(null);
              }}
              placeholder="Enter code"
              autoComplete="off"
              autoCapitalize="characters"
              aria-invalid={message ? !message.ok : undefined}
              aria-describedby={`${id}-msg`}
              className="h-11 min-w-0 flex-1 border border-line bg-white px-3.5 text-base uppercase tracking-wider outline-none focus:border-burgundy aria-[invalid=true]:border-destructive"
            />
            <Button type="submit" variant="brand" size="cta" className="h-11 px-5">
              Apply
            </Button>
          </form>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Available demo coupons">
            {coupons.map((c) => (
              <li key={c.code}>
                <button
                  type="button"
                  title={c.description}
                  onClick={() => {
                    setCode(c.code);
                    inputRef.current?.focus();
                  }}
                  className="rounded-full border border-dashed border-burgundy/50 px-3 py-2 text-[11px] font-medium tracking-wider text-burgundy transition-colors hover:bg-burgundy hover:text-white"
                >
                  {c.code}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <p
        id={`${id}-msg`}
        role={message && !message.ok ? "alert" : "status"}
        className={cn("mt-2 min-h-5 text-sm", message?.ok ? "text-emerald-800" : "text-destructive")}
      >
        {message?.text}
      </p>
      {cart.couponNotice && !cart.coupon && (
        <p className="text-sm text-destructive">{cart.couponNotice}</p>
      )}
    </div>
  );
}
