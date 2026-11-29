import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { Container } from "./container";

interface PageHeaderProps {
  title: string;
  eyebrow?: string;
  description?: string;
  crumbs: Crumb[];
  children?: ReactNode;
}

/** Ivory title band used by the informational pages. */
export function PageHeader({ title, eyebrow, description, crumbs, children }: PageHeaderProps) {
  return (
    <header className="border-b border-line bg-ivory">
      <Container className="py-8 sm:py-14">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6 max-w-3xl">
          {eyebrow && <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-rose-dark">{eyebrow}</p>}
          <h1 className="text-balance font-heading text-4xl text-burgundy sm:text-5xl lg:text-6xl">{title}</h1>
          {description && <p className="mt-4 text-[15px] leading-relaxed text-muted-ink sm:text-lg">{description}</p>}
          {children}
        </div>
      </Container>
    </header>
  );
}
