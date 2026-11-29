"use client";

import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { useCallback, useState } from "react";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: string[];
  name: string;
  badge?: string;
}

const LABELS = ["Front view", "Alternate look", "Fabric detail"];

export function ProductGallery({ images, name, badge }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [lightbox, setLightbox] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(false);

  const count = images.length;
  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);
  const label = (i: number) => LABELS[i] ?? `View ${i + 1}`;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  };

  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row lg:gap-4" onKeyDown={onKey}>
      {/* Thumbnails */}
      <ul
        className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none lg:w-20 lg:flex-col lg:overflow-visible lg:pb-0"
        aria-label="Product images"
      >
        {images.map((src, i) => (
          <li key={src} className="shrink-0">
            <button
              type="button"
              onClick={() => go(i)}
              aria-label={`Show ${label(i).toLowerCase()}`}
              aria-current={i === index}
              className={cn(
                "relative block h-24 w-[4.5rem] overflow-hidden border bg-ivory transition-all lg:h-[6.25rem] lg:w-20",
                i === index ? "border-burgundy" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <ImageWithFallback src={src} alt="" fill sizes="80px" className="object-cover object-top" />
            </button>
          </li>
        ))}
      </ul>

      {/* Main image */}
      <div className="relative min-w-0 flex-1">
        <div
          className="group relative aspect-[4/5] cursor-zoom-in overflow-hidden bg-ivory"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onMouseMove={onMove}
          onClick={() => {
            setLightboxZoom(false);
            setLightbox(true);
          }}
        >
          <ImageWithFallback
            key={images[index]}
            src={images[index]}
            alt={`${name} — ${label(index).toLowerCase()}`}
            fill
            priority={index === 0}
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover object-top transition-transform duration-200 ease-out will-change-transform"
            style={{
              transform: hovering ? "scale(2)" : "scale(1)",
              transformOrigin: `${origin.x}% ${origin.y}%`,
            }}
          />
          {badge && (
            <span className="pointer-events-none absolute left-3 top-3 bg-burgundy px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
              {badge}
            </span>
          )}
          <span className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1.5 bg-white/90 px-3 py-2 text-[11px] uppercase tracking-wider text-ink lg:hidden">
            <ZoomIn className="h-4 w-4" /> Tap to zoom
          </span>
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition-colors hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next image"
              className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition-colors hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
        <p className="sr-only" aria-live="polite">
          Image {index + 1} of {count}: {label(index)}
        </p>
      </div>

      {/* Lightbox */}
      <Dialog open={lightbox} onOpenChange={setLightbox}>
        <DialogContent className="h-[94dvh] w-[96vw] max-w-5xl gap-0 overflow-hidden border-0 bg-ink p-0 sm:max-w-5xl">
          <DialogTitle className="sr-only">{name} — enlarged image</DialogTitle>
          <DialogDescription className="sr-only">Click the image to zoom in or out.</DialogDescription>
          <div
            className={cn("relative h-full w-full overflow-hidden", lightboxZoom ? "cursor-zoom-out" : "cursor-zoom-in")}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setOrigin({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
              setLightboxZoom((z) => !z);
            }}
            onMouseMove={(e) => {
              if (!lightboxZoom) return;
              const r = e.currentTarget.getBoundingClientRect();
              setOrigin({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
            }}
          >
            <ImageWithFallback
              src={images[index]}
              alt={name}
              fill
              sizes="96vw"
              className="object-contain transition-transform duration-300"
              style={{
                transform: lightboxZoom ? "scale(2.2)" : "scale(1)",
                transformOrigin: `${origin.x}% ${origin.y}%`,
              }}
            />
          </div>
          {count > 1 && (
            <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="Previous image"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-ink"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="rounded-full bg-black/50 px-3 py-1 text-xs text-white">
                {index + 1} / {count}
              </span>
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label="Next image"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-ink"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
