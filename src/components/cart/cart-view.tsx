"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { CartItem } from "./cart-item";
import { CartSummary } from "./cart-summary";
import { CouponInput } from "./coupon-input";

function CartSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem]" aria-hidden>
      <div className="space-y-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="flex gap-4">
            <div className="aspect-[4/5] w-24 animate-pulse bg-ivory sm:w-32" />
            <div className="flex-1 space-y-3">
              <div className="h-5 w-3/4 animate-pulse bg-ivory" />
              <div className="h-4 w-1/2 animate-pulse bg-ivory" />
            </div>
          </div>
        ))}
      </div>
      <div className="h-72 animate-pulse bg-ivory" />
    </div>
  );
}

export function CartView() {
  const cart = useCart();

  if (!cart.hydrated) return <CartSkeleton />;

  if (cart.lines.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        description="Looks like you haven't added anything yet. Explore our sarees, lehengas and dupattas to get started."
      >
        <Button asChild variant="brand" size="cta">
          <Link href="/category/all">Start shopping</Link>
        </Button>
        <Button asChild variant="brand-outline" size="cta">
          <Link href="/wishlist">View wishlist</Link>
        </Button>
      </EmptyState>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14">
      <section aria-label="Cart items">
        <div className="flex items-baseline justify-between border-b border-line pb-4">
          <h2 className="font-heading text-2xl text-ink">
            {cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}
          </h2>
          <button
            type="button"
            onClick={cart.clear}
            className="hit-area text-xs text-muted-ink underline underline-offset-4 hover:text-destructive"
          >
            Clear cart
          </button>
        </div>
        <ul className="divide-y divide-line">
          {cart.lines.map((line) => (
            <CartItem key={line.product.id} line={line} />
          ))}
        </ul>
        <Button asChild variant="link" className="mt-2 px-0 text-burgundy">
          <Link href="/category/all">← Continue shopping</Link>
        </Button>
      </section>

      <aside aria-label="Order summary" className="space-y-6 border border-line bg-white p-6 sm:p-8 lg:sticky lg:top-28">
        <h2 className="font-heading text-2xl text-ink">Order summary</h2>
        <CouponInput />
        <CartSummary />
      </aside>
    </div>
  );
}
