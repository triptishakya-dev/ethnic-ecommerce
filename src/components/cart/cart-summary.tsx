"use client";

import { ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";

interface CartSummaryProps {
  /** Extra shipping (e.g. express delivery) added on top of the cart total. */
  extraShipping?: number;
  cta?: ReactNode;
  className?: string;
  showFreeShippingBar?: boolean;
}

export function FreeShippingBar() {
  const cart = useCart();
  const base = cart.subtotal - cart.couponDiscount;
  const remaining = FREE_SHIPPING_THRESHOLD - base;
  const pct = Math.min(100, Math.max(0, (base / FREE_SHIPPING_THRESHOLD) * 100));
  return (
    <div className="border border-line bg-ivory p-4">
      <p className="flex items-center gap-2 text-sm text-ink">
        <Truck className="h-4 w-4 shrink-0 text-rose" strokeWidth={1.6} />
        {remaining > 0 ? (
          <span>
            Add <strong className="font-semibold">{formatPrice(remaining)}</strong> more for free shipping
          </span>
        ) : (
          <span className="font-medium text-emerald-800">You&apos;ve unlocked free shipping!</span>
        )}
      </p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free shipping">
        <div className="h-full bg-burgundy transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Row({ label, value, strong, tone }: { label: string; value: ReactNode; strong?: boolean; tone?: "good" }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4", strong ? "text-base font-semibold text-ink" : "text-sm text-ink/80")}>
      <dt>{label}</dt>
      <dd className={cn("tabular-nums", tone === "good" && "font-medium text-emerald-800")}>{value}</dd>
    </div>
  );
}

export function CartSummary({ extraShipping = 0, cta, className, showFreeShippingBar = true }: CartSummaryProps) {
  const cart = useCart();
  const shipping = cart.shipping + extraShipping;
  const total = cart.total + extraShipping;

  return (
    <div className={cn("space-y-5", className)}>
      {showFreeShippingBar && <FreeShippingBar />}
      <dl className="space-y-3 border-b border-line pb-5">
        <Row label={`Subtotal (${cart.itemCount} ${cart.itemCount === 1 ? "item" : "items"})`} value={formatPrice(cart.mrpTotal)} />
        {cart.productSavings > 0 && (
          <Row label="Discount on MRP" value={`− ${formatPrice(cart.productSavings)}`} tone="good" />
        )}
        {cart.couponDiscount > 0 && cart.coupon && (
          <Row label={`Coupon (${cart.coupon.code})`} value={`− ${formatPrice(cart.couponDiscount)}`} tone="good" />
        )}
        <Row label="Shipping" value={shipping === 0 ? "Free" : formatPrice(shipping)} tone={shipping === 0 ? "good" : undefined} />
      </dl>
      <dl>
        <Row label="Estimated total" value={formatPrice(total)} strong />
      </dl>
      <p className="text-xs text-muted-ink">Inclusive of all taxes. Final amount is confirmed at checkout.</p>
      {cta ?? (
        <Button asChild variant="brand" size="cta" className="w-full">
          <Link href="/checkout">Proceed to checkout</Link>
        </Button>
      )}
      <p className="flex items-center justify-center gap-2 text-xs text-muted-ink">
        <ShieldCheck className="h-4 w-4" strokeWidth={1.5} /> Demo store — no payment is taken
      </p>
    </div>
  );
}
