"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** Reads the active tab from `?tab=` (so sidebar links can deep-link to it). Use inside <Suspense>. */
export function useTabParam<T extends string>(allowed: readonly T[], fallback: T) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const raw = params.get("tab");
  const tab = raw && (allowed as readonly string[]).includes(raw) ? (raw as T) : fallback;
  const setTab = (next: T) => router.replace(`${pathname}?tab=${next}`, { scroll: false });
  return [tab, setTab] as const;
}
