"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Footer column: collapsible accordion on mobile, always open from `md` up. */
export function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className="border-b border-ivory/15 md:border-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-12 w-full items-center justify-between py-3 text-left text-[11px] font-medium uppercase tracking-[0.24em] text-ivory md:pointer-events-none md:min-h-0 md:cursor-default md:pb-5 md:pt-0"
      >
        {title}
        <ChevronDown className={cn("h-4 w-4 transition-transform md:hidden", open && "rotate-180")} />
      </button>
      <div id={id} className={cn("pb-5 md:block md:pb-0", open ? "block" : "hidden")}>
        {children}
      </div>
    </div>
  );
}
