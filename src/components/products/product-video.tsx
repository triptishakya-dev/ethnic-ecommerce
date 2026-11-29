"use client";

import { Play } from "lucide-react";
import { useState } from "react";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { SectionHeading } from "@/components/common/section-heading";

/** Demo video block: shows a poster and a play control, but no real video file is wired up. */
export function ProductVideo({ poster, name }: { poster: string; name: string }) {
  const [played, setPlayed] = useState(false);
  return (
    <section aria-label={`Styling video for ${name}`}>
      <SectionHeading eyebrow="In motion" title="See it styled" align="left" className="mb-6 sm:mb-8" />
      <div className="relative mx-auto aspect-video max-w-4xl overflow-hidden bg-ink">
        <ImageWithFallback src={poster} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover object-top opacity-80" />
        {!played ? (
          <button
            type="button"
            onClick={() => setPlayed(true)}
            aria-label={`Play styling video for ${name}`}
            className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors hover:bg-black/30"
          >
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/95 text-burgundy shadow-lg">
              <Play className="ml-1 h-8 w-8 fill-burgundy" />
            </span>
          </button>
        ) : (
          <div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink/85 px-6 text-center text-white"
          >
            <p className="font-heading text-2xl">Demo video placeholder</p>
            <p className="max-w-sm text-sm text-white/75">
              This frontend demo has no video file connected. A styling reel would play here in a live store.
            </p>
            <button
              type="button"
              onClick={() => setPlayed(false)}
              className="mt-2 text-xs uppercase tracking-[0.2em] text-sage underline underline-offset-4"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
