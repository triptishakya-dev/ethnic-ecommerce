"use client";

import { Check, Heart, MapPin, Minus, MessageCircle, Plus, RotateCcw, ShieldCheck, Star, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { useHydrated } from "@/hooks/use-hydrated";
import { useWishlist } from "@/hooks/use-wishlist";
import { FREE_SHIPPING_THRESHOLD, whatsappLink } from "@/lib/constants";
import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";
import { ProductPrice } from "./product-price";
import { StockNotification } from "./stock-notification";

const MAX_QTY = 10;
const PIN_RE = /^[1-9]\d{5}$/;

function StockBadge({ product }: { product: Product }) {
  const map = {
    "in-stock": { text: "In stock — ready to ship", dot: "bg-emerald-600", cls: "text-emerald-800" },
    "low-stock": { text: `Only ${product.stockCount} left — order soon`, dot: "bg-amber-500", cls: "text-amber-800" },
    "out-of-stock": { text: "Currently out of stock", dot: "bg-destructive", cls: "text-destructive" },
  }[product.stock];
  return (
    <p className={cn("flex items-center gap-2 text-sm font-medium", map.cls)}>
      <span className={cn("h-2 w-2 rounded-full", map.dot)} aria-hidden /> {map.text}
    </p>
  );
}

export function ProductDetails({ product }: { product: Product }) {
  const router = useRouter();
  const cart = useCart();
  const wishlist = useWishlist();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [pin, setPin] = useState("");
  const [pinResult, setPinResult] = useState<{ ok: boolean; text: string } | null>(null);
  const pinId = useId();
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const soldOut = product.stock === "out-of-stock";
  const maxQty = Math.min(MAX_QTY, product.stockCount || MAX_QTY);
  const hydrated = useHydrated();
  const wished = hydrated && wishlist.has(product.id);

  const addToCart = () => {
    cart.addItem(product.id, qty);
    setAdded(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 2500);
  };

  const buyNow = () => {
    cart.addItem(product.id, qty);
    router.push("/checkout");
  };

  const checkPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!PIN_RE.test(pin)) {
      setPinResult({ ok: false, text: "Enter a valid 6-digit PIN code." });
      return;
    }
    const days = pin.startsWith("7") || pin.startsWith("79") ? [7, 9] : [3, 5];
    const fmt = (n: number) => {
      const d = new Date();
      d.setDate(d.getDate() + n);
      return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
    };
    setPinResult({
      ok: true,
      text: `Delivery to ${pin} by ${fmt(days[0])} – ${fmt(days[1])}. Cash on delivery available.`,
    });
  };

  const enquiry = whatsappLink(`Hi! I'd like to know more about "${product.name}" (SKU ${product.sku}, ${formatPrice(product.price)}).`);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-dark">
          {product.category === "sarees" ? "Saree" : product.category === "lehengas" ? "Lehenga" : "Dupatta"} · {product.fabric}
        </p>
        <h1 className="mt-2 font-heading text-3xl leading-tight text-ink sm:text-4xl">{product.name}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-ink">
          <span className="flex items-center gap-1.5">
            <Star className="h-4 w-4 fill-rose stroke-rose" />
            <span className="font-medium text-ink">{product.rating.toFixed(1)}</span>
            <a href="#reviews" className="hit-area underline underline-offset-4 hover:text-burgundy">
              {product.reviewCount} reviews
            </a>
          </span>
          <span>SKU: {product.sku}</span>
        </div>
      </div>

      <div className="border-y border-line py-5">
        <ProductPrice price={product.price} mrp={product.mrp} discount={product.discount} size="lg" />
        <p className="mt-1 text-xs text-muted-ink">Inclusive of all taxes. You save {formatPrice(product.mrp - product.price)}.</p>
      </div>

      <p className="text-[15px] leading-relaxed text-ink/80">{product.description}</p>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
        <div>
          <dt className="text-xs uppercase tracking-[0.18em] text-muted-ink">Colour</dt>
          <dd className="mt-1 flex items-center gap-2 font-medium text-ink">
            <span
              className="h-5 w-5 rounded-full border border-black/10"
              style={{ backgroundColor: product.colourHex }}
              aria-hidden
            />
            {product.colour}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.18em] text-muted-ink">Fabric</dt>
          <dd className="mt-1 font-medium text-ink">{product.fabric}</dd>
        </div>
      </dl>

      <div>
        <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-ink">Measurements</h2>
        <dl className="mt-3 divide-y divide-line border border-line bg-white text-sm">
          {product.measurements.map((m) => (
            <div key={m.label} className="flex justify-between gap-4 px-4 py-2.5">
              <dt className="text-muted-ink">{m.label}</dt>
              <dd className="text-right font-medium text-ink">{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <StockBadge product={product} />

      {soldOut ? (
        <StockNotification productName={product.name} />
      ) : (
        <div className="space-y-3">
          <div className="flex items-stretch gap-3">
            <div className="flex h-12 items-center border border-line bg-white" role="group" aria-label="Quantity">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
                className="flex h-12 w-11 items-center justify-center text-ink disabled:opacity-30"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-medium tabular-nums" aria-live="polite">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                disabled={qty >= maxQty}
                aria-label="Increase quantity"
                className="flex h-12 w-11 items-center justify-center text-ink disabled:opacity-30"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <Button
              type="button"
              variant="brand-outline"
              size="cta"
              className={cn(
                "min-w-0 flex-1 px-2 text-[11px] tracking-[0.1em] sm:px-7 sm:text-xs sm:tracking-[0.16em]",
                added && "bg-burgundy text-white",
              )}
              onClick={addToCart}
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" /> Added
                </>
              ) : (
                "Add to Cart"
              )}
            </Button>
            <button
              type="button"
              onClick={() => wishlist.toggle(product.id)}
              aria-pressed={wished}
              aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              className="flex h-12 w-12 shrink-0 items-center justify-center border border-line bg-white text-ink transition-colors hover:border-burgundy"
            >
              <Heart className={cn("h-5 w-5", wished && "fill-rose stroke-rose")} strokeWidth={1.6} />
            </button>
          </div>
          <Button type="button" variant="brand" size="cta" className="w-full" onClick={buyNow}>
            Buy Now
          </Button>
          <p className="min-h-5 text-sm text-burgundy" aria-live="polite">
            {added && (
              <>
                {qty} × added to your cart.{" "}
                <Link href="/cart" className="font-medium underline underline-offset-4">
                  View cart
                </Link>
              </>
            )}
          </p>
        </div>
      )}

      <Button asChild variant="outline" size="cta" className="w-full rounded-none border-[#178a45] text-[#12733a] hover:bg-[#178a45] hover:text-white">
        <a href={enquiry} target="_blank" rel="noopener noreferrer">
          <MessageCircle className="h-4 w-4" /> WhatsApp enquiry
        </a>
      </Button>

      {/* PIN code check (demo UI) */}
      <form onSubmit={checkPin} noValidate className="border border-line bg-ivory p-4">
        <label htmlFor={pinId} className="flex items-center gap-2 text-sm font-medium text-ink">
          <MapPin className="h-4 w-4 text-rose" /> Check delivery
          <span className="text-xs font-normal text-muted-ink">(demo)</span>
        </label>
        <div className="mt-3 flex gap-2">
          <input
            id={pinId}
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, ""));
              if (pinResult) setPinResult(null);
            }}
            placeholder="6-digit PIN code"
            aria-invalid={pinResult ? !pinResult.ok : undefined}
            className="h-11 min-w-0 flex-1 border border-line bg-white px-3 text-base outline-none focus:border-burgundy aria-[invalid=true]:border-destructive"
          />
          <Button type="submit" variant="brand" size="cta" className="h-11 px-5">
            Check
          </Button>
        </div>
        <p
          role="status"
          className={cn("mt-2 min-h-5 text-sm", pinResult?.ok ? "text-emerald-800" : "text-destructive")}
        >
          {pinResult?.text}
        </p>
      </form>

      <ul className="grid gap-3 text-sm text-ink/80 sm:grid-cols-3">
        <li className="flex items-start gap-2">
          <Truck className="mt-0.5 h-4 w-4 shrink-0 text-rose" strokeWidth={1.5} /> Free shipping above{" "}
          {formatPrice(FREE_SHIPPING_THRESHOLD)}
        </li>
        <li className="flex items-start gap-2">
          <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-rose" strokeWidth={1.5} /> 7-day easy returns
        </li>
        <li className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-rose" strokeWidth={1.5} /> Authenticity assured
        </li>
      </ul>
    </div>
  );
}
