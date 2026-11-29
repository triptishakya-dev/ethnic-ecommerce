import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  action?: { label: ReactNode; href: string };
  className?: string;
  as?: "h1" | "h2" | "h3";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  action,
  className,
  as: Heading = "h2",
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div
      className={cn(
        "mb-8 flex flex-col gap-3 sm:mb-12",
        centered ? "items-center text-center" : "items-start sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", centered && "mx-auto")}>
        {eyebrow && (
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.28em] text-rose-dark">{eyebrow}</p>
        )}
        <Heading className="font-heading text-3xl leading-tight text-ink sm:text-4xl lg:text-[2.75rem]">
          {title}
        </Heading>
        {description && <p className="mt-3 text-sm leading-relaxed text-muted-ink sm:text-base">{description}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="hit-area shrink-0 border-b border-burgundy pb-0.5 text-sm font-medium text-burgundy transition-colors hover:border-rose-dark hover:text-rose-dark"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
