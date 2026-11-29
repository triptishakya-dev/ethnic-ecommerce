"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function greetingNow(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

/** Time-of-day greeting. Neutral on the server so prerendering never reads the clock. */
export function useGreeting(): string {
  return useSyncExternalStore(subscribe, greetingNow, () => "Welcome back");
}
