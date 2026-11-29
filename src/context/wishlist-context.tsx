"use client";

import {
  createContext,
  useCallback,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import { createPersistentStore } from "@/lib/persistent-store";
import { getProductById } from "@/lib/products";
import type { Product } from "@/types/product";

const wishlistStore = createPersistentStore<string[]>(STORAGE_KEYS.wishlist, []);
const noopSubscribe = () => () => {};

export interface WishlistContextValue {
  hydrated: boolean;
  ids: string[];
  items: Product[];
  count: number;
  has: (productId: string) => boolean;
  add: (productId: string) => void;
  remove: (productId: string) => void;
  toggle: (productId: string) => boolean;
  clear: () => void;
}

export const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const ids = useSyncExternalStore(wishlistStore.subscribe, wishlistStore.getSnapshot, wishlistStore.getServerSnapshot);
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const items = useMemo(
    () => ids.flatMap((id) => {
      const p = getProductById(id);
      return p ? [p] : [];
    }),
    [ids],
  );

  const has = useCallback((id: string) => ids.includes(id), [ids]);

  const add = useCallback((id: string) => {
    const current = wishlistStore.getSnapshot();
    if (!current.includes(id)) wishlistStore.set([...current, id]);
  }, []);

  const remove = useCallback((id: string) => {
    wishlistStore.set(wishlistStore.getSnapshot().filter((x) => x !== id));
  }, []);

  /** Returns true when the product is now in the wishlist. */
  const toggle = useCallback((id: string) => {
    const current = wishlistStore.getSnapshot();
    if (current.includes(id)) {
      wishlistStore.set(current.filter((x) => x !== id));
      return false;
    }
    wishlistStore.set([...current, id]);
    return true;
  }, []);

  const clear = useCallback(() => wishlistStore.set([]), []);

  const value = useMemo<WishlistContextValue>(
    () => ({ hydrated, ids, items, count: items.length, has, add, remove, toggle, clear }),
    [hydrated, ids, items, has, add, remove, toggle, clear],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
