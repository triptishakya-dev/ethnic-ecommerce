"use client";

import { Check, Heart, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/common/empty-state";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { ProductPrice } from "@/components/products/product-price";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import type { Product } from "@/types/product";

function WishlistCard({ product, onMoved }: { product: Product; onMoved: (name: string) => void }) {
  const cart = useCart();
  const wishlist = useWishlist();
  const soldOut = product.stock === "out-of-stock";
  const href = `/products/${product.slug}`;

  return (
    <li className="group flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
        <Link href={href} aria-label={product.name} className="absolute inset-0">
          <ImageWithFallback
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className={soldOut ? "object-cover object-top opacity-70 grayscale-[40%]" : "object-cover object-top transition-transform duration-700 group-hover:scale-105"}
          />
        </Link>
        <button
          type="button"
          onClick={() => wishlist.remove(product.id)}
          aria-label={`Remove ${product.name} from wishlist`}
          className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition-colors hover:bg-white hover:text-destructive sm:right-3 sm:top-3"
        >
          <X className="h-[18px] w-[18px]" strokeWidth={1.8} />
        </button>
        {soldOut && (
          <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-ink/80 py-1.5 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-white">
            Sold Out
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-3.5">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted-ink">{product.fabric}</p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.75rem] font-heading text-[17px] leading-snug text-ink">
          <Link href={href} className="transition-colors hover:text-burgundy">
            {product.name}
          </Link>
        </h3>
        <ProductPrice price={product.price} mrp={product.mrp} discount={product.discount} className="mt-2" />
        <Button
          type="button"
          variant="brand-outline"
          size="cta"
          className="mt-3.5 h-11 w-full px-2 text-[11px]"
          disabled={soldOut}
          onClick={() => {
            cart.addItem(product.id, 1);
            wishlist.remove(product.id);
            onMoved(product.name);
          }}
        >
          {soldOut ? (
            "Sold Out"
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" strokeWidth={1.6} /> Move to Cart
            </>
          )}
        </Button>
      </div>
    </li>
  );
}

function WishlistSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse bg-ivory" />
          <div className="mt-3 h-4 w-3/4 animate-pulse bg-ivory" />
        </div>
      ))}
    </div>
  );
}

export function WishlistView() {
  const wishlist = useWishlist();
  const cart = useCart();
  const [notice, setNotice] = useState<string | null>(null);

  if (!wishlist.hydrated) return <WishlistSkeleton />;

  if (wishlist.items.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your wishlist is empty"
        description="Tap the heart on any piece you love and it will wait for you here."
      >
        <Button asChild variant="brand" size="cta">
          <Link href="/category/all">Discover styles</Link>
        </Button>
        <Button asChild variant="brand-outline" size="cta">
          <Link href="/category/new-arrivals">See new arrivals</Link>
        </Button>
      </EmptyState>
    );
  }

  const movable = wishlist.items.filter((p) => p.stock !== "out-of-stock");

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <p className="text-sm text-muted-ink">
          <span className="font-medium text-ink">{wishlist.items.length}</span>{" "}
          {wishlist.items.length === 1 ? "saved style" : "saved styles"}
        </p>
        <div className="flex items-center gap-4">
          {movable.length > 0 && (
            <Button
              type="button"
              variant="brand"
              size="cta"
              className="h-11"
              onClick={() => {
                movable.forEach((p) => {
                  cart.addItem(p.id, 1);
                  wishlist.remove(p.id);
                });
                setNotice(`${movable.length} ${movable.length === 1 ? "item" : "items"} moved to your cart.`);
              }}
            >
              Move all to cart
            </Button>
          )}
          <button
            type="button"
            onClick={wishlist.clear}
            className="hit-area text-xs text-muted-ink underline underline-offset-4 hover:text-destructive"
          >
            Clear wishlist
          </button>
        </div>
      </div>

      <p role="status" className="min-h-6 pt-3 text-sm text-emerald-800">
        {notice && (
          <span className="inline-flex items-center gap-2">
            <Check className="h-4 w-4" /> {notice}{" "}
            <Link href="/cart" className="font-medium underline underline-offset-4">
              View cart
            </Link>
          </span>
        )}
      </p>

      <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-6">
        {wishlist.items.map((p) => (
          <WishlistCard
            key={p.id}
            product={p}
            onMoved={(name) => setNotice(`${name} moved to your cart.`)}
          />
        ))}
      </ul>
    </div>
  );
}
