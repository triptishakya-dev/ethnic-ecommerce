"use client";

import { ArrowUp } from "lucide-react";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="flex h-11 items-center gap-2 rounded-full border border-ivory/30 px-4 text-xs uppercase tracking-[0.2em] text-ivory transition-colors hover:border-ivory hover:bg-ivory hover:text-burgundy"
    >
      Back to top <ArrowUp className="h-4 w-4" />
    </button>
  );
}
