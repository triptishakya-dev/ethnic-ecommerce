"use client";

import { Check, Heart, ShoppingBag, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { useCart } from "@/hooks/use-cart";
import { useHydrated } from "@/hooks/use-hydrated";
import { useWishlist } from "@/hooks/use-wishlist";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";
import { ProductPrice } from "./product-price";

interface ProductCardProps {
  product: Product;
  /** Mark the image as above-the-fold. */
  priority?: boolean;
  sizes?: string;
  className?: string;
}

export function ProductCard({
  product,
  priority = false,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw",
  className,
}: ProductCardProps) {
  const cart = useCart();
  const wishlist = useWishlist();
  const [added, setAdded] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const soldOut = product.stock === "out-of-stock";
  const hydrated = useHydrated();
  const wished = hydrated && wishlist.has(product.id);

  const handleAdd = () => {
    cart.addItem(product.id, 1);
    setAdded(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className={cn("group flex flex-col", className)}>
      <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
        <Link href={`/products/${product.slug}`} aria-label={product.name} className="absolute inset-0 block">
          <ImageWithFallback
            src={product.images[0]}
            alt={product.name}
            fill
            sizes={sizes}
            priority={priority}
            className={cn(
              "object-cover object-top transition-all duration-700",
              product.images[1] && "group-hover:opacity-0",
              soldOut && "opacity-70 grayscale-[40%]",
            )}
          />
          {product.images[1] && (
            <ImageWithFallback
              src={product.images[1]}
              alt=""
              fill
              sizes={sizes}
              className="object-cover object-top opacity-0 transition-all duration-700 group-hover:scale-[1.03] group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1.5 sm:left-3 sm:top-3">
          {product.discount > 0 && (
            <span className="bg-white px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-burgundy">
              {product.discount}% off
            </span>
          )}
          {product.isBestSeller && (
            <span className="bg-burgundy px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
              Best Seller
            </span>
          )}
          {product.isNewArrival && !product.isBestSeller && (
            <span className="bg-sage px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink">New</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => wishlist.toggle(product.id)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur transition-all hover:bg-white sm:right-3 sm:top-3"
        >
          <Heart
            className={cn("h-[19px] w-[19px] transition-colors", wished && "fill-rose stroke-rose")}
            strokeWidth={1.6}
          />
        </button>

        {soldOut && (
          <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-ink/80 py-1.5 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-white">
            Sold Out
          </span>
        )}
        {product.stock === "low-stock" && !soldOut && (
          <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-white/90 py-1.5 text-center text-[11px] font-medium uppercase tracking-[0.16em] text-burgundy">
            Only {product.stockCount} left
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted-ink">
          {product.fabric}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.75rem] font-heading text-[17px] leading-snug text-ink">
          <Link href={`/products/${product.slug}`} className="transition-colors hover:text-burgundy">
            {product.name}
          </Link>
        </h3>
        <div className="mt-1 flex items-center gap-1 text-xs text-muted-ink">
          <Star className="h-3.5 w-3.5 fill-rose stroke-rose" />
          <span className="font-medium text-ink">{product.rating.toFixed(1)}</span>
          <span>({product.reviewCount})</span>
        </div>
        <ProductPrice price={product.price} mrp={product.mrp} discount={product.discount} className="mt-2" />

        <button
          type="button"
          onClick={handleAdd}
          disabled={soldOut}
          aria-live="polite"
          className={cn(
            "mt-3.5 flex h-11 w-full items-center justify-center gap-2 border text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors disabled:cursor-not-allowed disabled:border-line disabled:text-muted-ink",
            added
              ? "border-burgundy bg-burgundy text-white"
              : "border-burgundy text-burgundy hover:bg-burgundy hover:text-white",
          )}
        >
          {soldOut ? (
            "Sold Out"
          ) : added ? (
            <>
              <Check className="h-4 w-4" /> Added to Cart
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" strokeWidth={1.6} /> Add to Cart
            </>
          )}
        </button>
      </div>
    </article>
  );
}
