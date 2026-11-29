"use client";

import { useSyncExternalStore } from "react";

/** True once the page has scrolled past `threshold` px. SSR-safe (false on server). */
export function useScrolled(threshold = 8): boolean {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener("scroll", onChange, { passive: true });
      return () => window.removeEventListener("scroll", onChange);
    },
    () => window.scrollY > threshold,
    () => false,
  );
}
