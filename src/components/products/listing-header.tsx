import { Breadcrumbs, type Crumb } from "@/components/common/breadcrumbs";
import { Container } from "@/components/common/container";
import { ImageWithFallback } from "@/components/common/image-with-fallback";

interface ListingHeaderProps {
  title: string;
  description: string;
  crumbs: Crumb[];
  eyebrow?: string;
  /** Optional banner photo shown behind the heading (collections). */
  image?: string;
  total: number;
}

export function ListingHeader({ title, description, crumbs, eyebrow, image, total }: ListingHeaderProps) {
  return (
    <header className="relative overflow-hidden border-b border-line bg-ivory">
      {image && (
        <div className="absolute inset-y-0 right-0 hidden w-2/5 md:block">
          <ImageWithFallback src={image} alt="" fill priority sizes="40vw" className="object-cover object-[50%_20%]" />
          <div className="absolute inset-0 bg-gradient-to-r from-ivory via-ivory/40 to-transparent" />
        </div>
      )}
      <Container className="relative py-8 sm:py-12">
        <Breadcrumbs items={crumbs} />
        <div className="mt-5 max-w-2xl">
          {eyebrow && <p className="mb-2 text-xs font-medium uppercase tracking-[0.28em] text-rose-dark">{eyebrow}</p>}
          <h1 className="font-heading text-4xl text-burgundy sm:text-5xl">{title}</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-ink">{description}</p>
          <p className="mt-4 text-xs uppercase tracking-[0.2em] text-ink/70">{total} styles</p>
        </div>
      </Container>
    </header>
  );
}
