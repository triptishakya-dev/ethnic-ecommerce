import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shared input styling for all plain-HTML form controls. */
export const fieldClass =
  "h-12 w-full min-w-0 border border-line bg-white px-3.5 text-base text-ink outline-none transition-colors placeholder:text-muted-ink focus:border-burgundy aria-[invalid=true]:border-destructive";

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

/** Label + control + inline error. The control must set `id`, `aria-invalid` and `aria-describedby` itself. */
export function FormField({ id, label, error, hint, required, className, children }: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted-ink">
          {hint}
        </p>
      )}
      <p id={`${id}-error`} role={error ? "alert" : undefined} className="min-h-0 text-xs text-destructive">
        {error}
      </p>
    </div>
  );
}
