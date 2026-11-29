"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { DemoCollection, DemoValue } from "@/lib/admin/demo-storage";
import { useHydrated } from "./use-hydrated";

/** Reactive CRUD over a demo collection (localStorage-backed, seeded from static data). */
export function useDemoCollection<T extends { id: string }>(demo: DemoCollection<T>) {
  const { store } = demo;
  const items = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const hydrated = useHydrated();

  const add = useCallback((item: T) => store.set([item, ...store.getSnapshot()]), [store]);
  const update = useCallback(
    (id: string, patch: Partial<T>) =>
      store.set(store.getSnapshot().map((i) => (i.id === id ? { ...i, ...patch } : i))),
    [store],
  );
  const upsert = useCallback(
    (item: T) => {
      const current = store.getSnapshot();
      store.set(current.some((i) => i.id === item.id) ? current.map((i) => (i.id === item.id ? item : i)) : [item, ...current]);
    },
    [store],
  );
  const remove = useCallback((id: string) => store.set(store.getSnapshot().filter((i) => i.id !== id)), [store]);
  const replaceAll = useCallback((next: T[]) => store.set(next), [store]);
  const reset = useCallback(() => demo.reset(), [demo]);

  return { items, hydrated, add, update, upsert, remove, replaceAll, reset };
}

/** Reactive single value (e.g. a settings object) persisted to localStorage. */
export function useDemoValue<T>(demo: DemoValue<T>) {
  const { store } = demo;
  const value = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const hydrated = useHydrated();
  const set = useCallback((next: T) => store.set(next), [store]);
  const patch = useCallback((p: Partial<T>) => store.set({ ...store.getSnapshot(), ...p }), [store]);
  const reset = useCallback(() => demo.reset(), [demo]);
  return { value, hydrated, set, patch, reset };
}
