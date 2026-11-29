"use client";

import { ArrowLeft, ArrowRight, ImagePlus, Link2, Star, Trash2 } from "lucide-react";
import { useId, useRef, useState } from "react";
import { AdminImage } from "@/components/admin/common/admin-image";
import { adminField } from "@/components/admin/common/form-controls";
import { Button } from "@/components/ui/button";
import { fileToResizedDataUrl } from "@/lib/admin/image";
import { cn } from "@/lib/utils";

const MAX_IMAGES = 8;

interface ProductImageUploadProps {
  value: string[];
  onChange: (next: string[]) => void;
  error?: string;
}

/**
 * Multi-image picker: local file selection with preview, add-by-URL, remove, reorder and "make main".
 * Files are read in the browser only — there is no upload service.
 */
export function ProductImageUpload({ value, onChange, error }: ProductImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const id = useId();

  const addFiles = async (files: FileList | File[]) => {
    const room = MAX_IMAGES - value.length;
    const list = [...files].filter((f) => f.type.startsWith("image/")).slice(0, room);
    if (list.length === 0) return setProblem(room <= 0 ? `You can add up to ${MAX_IMAGES} images.` : "Please choose image files (JPG, PNG or WebP).");
    setProblem(null);
    try {
      const urls = await Promise.all(list.map((f) => fileToResizedDataUrl(f)));
      onChange([...value, ...urls]);
    } catch {
      setProblem("One of those files couldn't be read. Try a different image.");
    }
  };

  const addUrl = () => {
    const u = url.trim();
    if (!/^https?:\/\/.+/i.test(u)) return setProblem("Enter a full image URL starting with https://");
    if (value.length >= MAX_IMAGES) return setProblem(`You can add up to ${MAX_IMAGES} images.`);
    setProblem(null);
    onChange([...value, u]);
    setUrl("");
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= value.length) return;
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  const tileBtn =
    "flex h-8 w-8 items-center justify-center rounded-md bg-white/95 text-foreground shadow-sm transition-colors hover:bg-white disabled:opacity-40";

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void addFiles(e.dataTransfer.files);
        }}
        className={cn("rounded-xl border-2 border-dashed p-3 transition-colors", dragging ? "border-brand-rose bg-brand-rose/10" : "border-input bg-muted/30")}
      >
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {value.map((src, i) => (
            <li key={`${i}-${src.slice(-24)}`} className="group relative aspect-[4/5] overflow-hidden rounded-lg bg-muted">
              <AdminImage src={src} alt={`Product image ${i + 1}`} fill sizes="200px" className="object-cover object-top" />
              {i === 0 && (
                <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-brand-burgundy px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                  <Star className="h-3 w-3 fill-white" /> Main
                </span>
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/55 to-transparent p-2">
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move image ${i + 1} earlier`} className={tileBtn}>
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => move(i, i + 1)} disabled={i === value.length - 1} aria-label={`Move image ${i + 1} later`} className={tileBtn}>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex gap-1">
                  {i !== 0 && (
                    <button type="button" onClick={() => move(i, 0)} aria-label={`Make image ${i + 1} the main image`} className={tileBtn}>
                      <Star className="h-4 w-4" />
                    </button>
                  )}
                  <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label={`Remove image ${i + 1}`} className={cn(tileBtn, "text-danger-fg")}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
          {value.length < MAX_IMAGES && (
            <li className="aspect-[4/5]">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-white px-2 text-center text-muted-foreground transition-colors hover:border-brand-rose hover:text-foreground"
              >
                <ImagePlus className="h-6 w-6" strokeWidth={1.5} />
                <span className="text-xs font-medium">Add images</span>
                <span className="hidden text-[11px] sm:block">or drop files here</span>
              </button>
            </li>
          )}
        </ul>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            if (e.target.files) void addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor={`${id}-url`} className="sr-only">
            Image URL
          </label>
          <input
            id={`${id}-url`}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addUrl();
              }
            }}
            placeholder="…or paste an image URL"
            className={cn(adminField, "pl-9")}
          />
        </div>
        <Button type="button" variant="outline" className="h-10" onClick={addUrl}>
          Add URL
        </Button>
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        {value.length}/{MAX_IMAGES} images · the first image is the main one. Selected files stay in your browser (demo — nothing is uploaded).
      </p>
      {(error || problem) && (
        <p role="alert" className="mt-1.5 text-xs text-danger-fg">
          {error ?? problem}
        </p>
      )}
    </div>
  );
}
