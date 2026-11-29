import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, children, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-4 py-16 text-center sm:py-24", className)}>
      <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-ivory text-rose">
        <Icon className="h-7 w-7" strokeWidth={1.4} />
      </span>
      <h2 className="font-heading text-2xl text-ink sm:text-3xl">{title}</h2>
      {description && <p className="mt-3 max-w-md text-sm text-muted-ink sm:text-base">{description}</p>}
      {children && <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
