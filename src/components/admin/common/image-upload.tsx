"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import { useId, useRef, useState } from "react";
import { fileToResizedDataUrl } from "@/lib/admin/image";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  /** Image as a data URL (or any image URL). */
  value: string | null | undefined;
  onChange: (dataUrl: string | null) => void;
  label: string;
  hint?: string;
  /** Tailwind aspect class for the preview frame. */
  aspectClass?: string;
  maxSizeMb?: number;
  className?: string;
}

/**
 * Local-file image picker with drag-and-drop and preview. The file is read in the browser only —
 * there is no upload service behind this.
 */
export function ImageUpload({ value, onChange, label, hint, aspectClass = "aspect-[4/5]", maxSizeMb = 3, className }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const id = useId();

  const read = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please choose an image file (JPG, PNG or WebP).");
    if (file.size > maxSizeMb * 1024 * 1024) return setError(`That image is larger than ${maxSizeMb} MB.`);
    setError(null);
    fileToResizedDataUrl(file)
      .then(onChange)
      .catch(() => setError("Couldn't read that file. Try another image."));
  };

  return (
    <div className={className}>
      <p id={`${id}-label`} className="mb-1.5 text-sm font-medium text-foreground">
        {label}
      </p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          read(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          "relative overflow-hidden rounded-xl border-2 border-dashed bg-muted/40 transition-colors",
          aspectClass,
          dragging ? "border-brand-rose bg-brand-rose/10" : "border-input",
        )}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- local data URL preview, not a remote asset
          <img src={value} alt={`${label} preview`} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            aria-labelledby={`${id}-label`}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center text-muted-foreground transition-colors hover:text-foreground"
          >
            <ImagePlus className="h-7 w-7" strokeWidth={1.5} />
            <span className="text-sm font-medium">Click or drop an image</span>
            <span className="text-xs">JPG, PNG or WebP · up to {maxSizeMb} MB</span>
          </button>
        )}

        {value && (
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/60 to-transparent p-2.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="h-9 rounded-lg bg-white/95 px-3 text-xs font-medium text-foreground hover:bg-white"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label={`Remove ${label}`}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 text-danger-fg hover:bg-white"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            read(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {hint && !error && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-danger-fg">
          {error}
        </p>
      )}
    </div>
  );
}
