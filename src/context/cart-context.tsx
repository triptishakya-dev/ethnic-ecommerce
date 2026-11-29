"use client";

import {
  createContext,
  useCallback,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { coupons } from "@/data/offers";
import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  STORAGE_KEYS,
} from "@/lib/constants";
import { createPersistentStore } from "@/lib/persistent-store";
import { getProductById } from "@/lib/products";
import type { CartLine, Coupon, CouponResult } from "@/types/cart";
import type { Product } from "@/types/product";

const MAX_QTY = 10;

const cartStore = createPersistentStore<CartLine[]>(STORAGE_KEYS.cart, []);
const couponStore = createPersistentStore<string | null>(STORAGE_KEYS.coupon, null);
const noopSubscribe = () => () => {};

export interface ResolvedCartLine {
  product: Product;
  quantity: number;
  lineTotal: number;
  lineMrpTotal: number;
}

export interface CartContextValue {
  /** False during SSR/first paint — avoid rendering counts until true. */
  hydrated: boolean;
  lines: ResolvedCartLine[];
  itemCount: number;
  subtotal: number;
  mrpTotal: number;
  /** Savings from MRP vs selling price. */
  productSavings: number;
  coupon: Coupon | null;
  couponDiscount: number;
  /** Set when a stored coupon no longer qualifies (e.g. subtotal dropped). */
  couponNotice: string | null;
  shipping: number;
  total: number;
  addItem: (productId: string, quantity?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
  applyCoupon: (code: string) => CouponResult;
  removeCoupon: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

function evaluateCoupon(coupon: Coupon, subtotal: number): CouponResult {
  if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
    return {
      ok: false,
      message: `Add ₹${(coupon.minSubtotal - subtotal).toLocaleString("en-IN")} more to use ${coupon.code}.`,
    };
  }
  return { ok: true, coupon };
}

function discountFor(coupon: Coupon, subtotal: number): number {
  const raw = coupon.type === "percent" ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  const capped = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
  return Math.min(capped, subtotal);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const storedLines = useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot);
  const couponCode = useSyncExternalStore(couponStore.subscribe, couponStore.getSnapshot, couponStore.getServerSnapshot);
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const lines = useMemo<ResolvedCartLine[]>(
    () =>
      storedLines.flatMap((l) => {
        const product = getProductById(l.productId);
        if (!product) return [];
        return [
          {
            product,
            quantity: l.quantity,
            lineTotal: product.price * l.quantity,
            lineMrpTotal: product.mrp * l.quantity,
          },
        ];
      }),
    [storedLines],
  );

  const totals = useMemo(() => {
    const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
    const mrpTotal = lines.reduce((s, l) => s + l.lineMrpTotal, 0);
    const itemCount = lines.reduce((s, l) => s + l.quantity, 0);
    const found = couponCode ? coupons.find((c) => c.code === couponCode) ?? null : null;
    const check = found ? evaluateCoupon(found, subtotal) : null;
    const coupon = check?.ok ? check.coupon : null;
    const couponDiscount = coupon ? discountFor(coupon, subtotal) : 0;
    const couponNotice = check && !check.ok ? check.message : null;
    const afterDiscount = subtotal - couponDiscount;
    const shipping = subtotal === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    return {
      subtotal,
      mrpTotal,
      itemCount,
      coupon,
      couponDiscount,
      couponNotice,
      shipping,
      total: afterDiscount + shipping,
      productSavings: mrpTotal - subtotal,
    };
  }, [lines, couponCode]);

  const clampQty = (product: Product, qty: number) =>
    Math.max(1, Math.min(qty, MAX_QTY, product.stockCount || MAX_QTY));

  const addItem = useCallback((productId: string, quantity = 1) => {
    const product = getProductById(productId);
    if (!product || product.stock === "out-of-stock") return;
    const current = cartStore.getSnapshot();
    const existing = current.find((l) => l.productId === productId);
    const next = existing
      ? current.map((l) =>
          l.productId === productId ? { ...l, quantity: clampQty(product, l.quantity + quantity) } : l,
        )
      : [...current, { productId, quantity: clampQty(product, quantity) }];
    cartStore.set(next);
  }, []);

  const removeItem = useCallback((productId: string) => {
    cartStore.set(cartStore.getSnapshot().filter((l) => l.productId !== productId));
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    const product = getProductById(productId);
    if (!product) return;
    if (quantity < 1) {
      cartStore.set(cartStore.getSnapshot().filter((l) => l.productId !== productId));
      return;
    }
    cartStore.set(
      cartStore
        .getSnapshot()
        .map((l) => (l.productId === productId ? { ...l, quantity: clampQty(product, quantity) } : l)),
    );
  }, []);

  const clear = useCallback(() => {
    cartStore.set([]);
    couponStore.set(null);
  }, []);

  const applyCoupon = useCallback(
    (raw: string): CouponResult => {
      const code = raw.trim().toUpperCase();
      if (!code) return { ok: false, message: "Enter a coupon code." };
      const found = coupons.find((c) => c.code === code);
      if (!found) return { ok: false, message: "That code isn't valid. Try FESTIVE10." };
      const result = evaluateCoupon(found, totals.subtotal);
      if (result.ok) couponStore.set(found.code);
      return result;
    },
    [totals.subtotal],
  );

  const removeCoupon = useCallback(() => couponStore.set(null), []);

  const value = useMemo<CartContextValue>(
    () => ({
      hydrated,
      lines,
      itemCount: totals.itemCount,
      subtotal: totals.subtotal,
      mrpTotal: totals.mrpTotal,
      productSavings: totals.productSavings,
      coupon: totals.coupon,
      couponDiscount: totals.couponDiscount,
      couponNotice: totals.couponNotice,
      shipping: totals.shipping,
      total: totals.total,
      addItem,
      removeItem,
      setQuantity,
      clear,
      applyCoupon,
      removeCoupon,
    }),
    [hydrated, lines, totals, addItem, removeItem, setQuantity, clear, applyCoupon, removeCoupon],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
