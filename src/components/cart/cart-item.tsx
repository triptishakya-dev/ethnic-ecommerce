"use client";

import { Heart, Trash2 } from "lucide-react";
import Link from "next/link";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { QuantityStepper } from "@/components/common/quantity-stepper";
import { ProductPrice } from "@/components/products/product-price";
import type { ResolvedCartLine } from "@/context/cart-context";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { formatPrice } from "@/lib/format-price";

export function CartItem({ line }: { line: ResolvedCartLine }) {
  const cart = useCart();
  const wishlist = useWishlist();
  const { product, quantity } = line;
  const maxQty = Math.min(10, product.stockCount || 10);
  const href = `/products/${product.slug}`;

  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-x-4 gap-y-3 py-6 sm:grid-cols-[7.5rem_1fr] sm:gap-x-6">
      <Link href={href} className="relative block aspect-[4/5] overflow-hidden bg-ivory" aria-label={product.name}>
        <ImageWithFallback src={product.images[0]} alt={product.name} fill sizes="120px" className="object-cover object-top" />
      </Link>

      <div className="flex min-w-0 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted-ink">{product.fabric}</p>
            <h3 className="mt-1 font-heading text-lg leading-snug text-ink sm:text-xl">
              <Link href={href} className="transition-colors hover:text-burgundy">
                {product.name}
              </Link>
            </h3>
            <p className="mt-1 text-xs text-muted-ink">
              {product.colour} · SKU {product.sku}
            </p>
          </div>
          <div className="hidden text-right sm:block">
            <p className="text-base font-semibold text-ink">{formatPrice(line.lineTotal)}</p>
            {quantity > 1 && <p className="text-xs text-muted-ink">{formatPrice(product.price)} each</p>}
          </div>
        </div>

        <ProductPrice price={product.price} mrp={product.mrp} discount={product.discount} className="mt-2 sm:hidden" />
        <p className="mt-2 hidden text-xs text-muted-ink sm:block">
          MRP <span className="line-through">{formatPrice(product.mrp)}</span> ·{" "}
          <span className="font-medium text-burgundy">{product.discount}% off</span>
        </p>

        {product.stock === "low-stock" && (
          <p className="mt-2 text-xs font-medium text-amber-800">Only {product.stockCount} left</p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <QuantityStepper
            value={quantity}
            max={maxQty}
            label={`Quantity of ${product.name}`}
            onChange={(q) => cart.setQuantity(product.id, q)}
          />
          <p className="text-base font-semibold text-ink sm:hidden">{formatPrice(line.lineTotal)}</p>
          <div className="flex items-center gap-1 text-xs">
            <button
              type="button"
              onClick={() => {
                wishlist.add(product.id);
                cart.removeItem(product.id);
              }}
              className="flex h-10 items-center gap-1.5 px-2 text-muted-ink transition-colors hover:text-burgundy"
            >
              <Heart className="h-4 w-4" strokeWidth={1.5} /> <span className="hidden sm:inline">Save for later</span>
              <span className="sm:hidden">Save</span>
            </button>
            <button
              type="button"
              onClick={() => cart.removeItem(product.id)}
              aria-label={`Remove ${product.name} from cart`}
              className="flex h-10 items-center gap-1.5 px-2 text-muted-ink transition-colors hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.5} /> Remove
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
