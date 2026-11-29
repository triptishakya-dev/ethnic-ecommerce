"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False on the server and during this component's own hydration, true afterwards.
 * Use it (instead of a provider-level flag) to gate localStorage-derived UI in components
 * that can hydrate late, e.g. inside Suspense boundaries.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
