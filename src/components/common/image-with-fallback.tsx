"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

type Props = Omit<ImageProps, "onError"> & {
  /** Classes for the fallback wrapper (defaults to filling the parent). */
  fallbackClassName?: string;
};

/**
 * `next/image` that retries once on a load error (flaky network, cold optimizer) and then swaps to an
 * on-brand placeholder, so layouts never collapse to a broken-image icon.
 */
export function ImageWithFallback({ src, alt, className, fallbackClassName, fill, ...rest }: Props) {
  // Track errors per source so a new `src` starts fresh without needing an effect.
  const [state, setState] = useState<{ src: unknown; errors: number }>({ src, errors: 0 });
  const errors = state.src === src ? state.errors : 0;

  if (errors >= 2) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex flex-col items-center justify-center gap-3 bg-ivory text-burgundy/60",
          fill ? "absolute inset-0" : "h-full w-full",
          fallbackClassName,
        )}
      >
        <svg viewBox="0 0 48 48" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
          <path d="M24 6c-3 6-9 9-9 16a9 9 0 0 0 18 0c0-7-6-10-9-16Z" />
          <path d="M16 38c2 3 5 4 8 4s6-1 8-4" />
          <circle cx="24" cy="23" r="2.5" />
        </svg>
        <span className="px-4 text-center font-heading text-xs uppercase tracking-[0.25em]">Demo</span>
      </div>
    );
  }

  return (
    <Image
      // Changing the key after the first failure remounts the <img>, which retries the request.
      key={errors}
      src={src}
      alt={alt}
      fill={fill}
      className={className}
      onError={() => setState({ src, errors: errors + 1 })}
      {...rest}
    />
  );
}
