import { BadgeCheck, Star } from "lucide-react";
import { SectionHeading } from "@/components/common/section-heading";
import { getReviewsFor } from "@/data/testimonials";
import type { Product } from "@/types/product";

function Stars({ value, className = "h-4 w-4" }: { value: number; className?: string }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`${className} ${i < Math.round(value) ? "fill-rose stroke-rose" : "stroke-line"}`} />
      ))}
    </span>
  );
}

export function ProductReviews({ product }: { product: Product }) {
  const reviews = getReviewsFor(product.id);
  // Deterministic demo distribution weighted to the product's average rating.
  const high = Math.round(product.rating * 20);
  const dist = [
    { star: 5, pct: Math.min(92, high - 6) },
    { star: 4, pct: Math.max(4, Math.round((100 - high) * 1.1)) },
    { star: 3, pct: 4 },
    { star: 2, pct: 1 },
    { star: 1, pct: 1 },
  ];

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-28">
      <SectionHeading as="h2" eyebrow="Customer reviews" title="What people are saying" align="left" className="mb-8 sm:mb-10" />
      <span id="reviews-heading" className="sr-only">
        Reviews for {product.name}
      </span>
      <div className="grid gap-10 lg:grid-cols-[18rem_1fr] lg:gap-16">
        <div>
          <p className="font-heading text-6xl text-burgundy">{product.rating.toFixed(1)}</p>
          <div className="mt-2">
            <Stars value={product.rating} className="h-5 w-5" />
          </div>
          <p className="mt-2 text-sm text-muted-ink">Based on {product.reviewCount} reviews</p>
          <ul className="mt-6 space-y-2" aria-label="Rating breakdown">
            {dist.map((d) => (
              <li key={d.star} className="flex items-center gap-3 text-xs text-muted-ink">
                <span className="w-8 shrink-0">{d.star} star</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                  <span className="block h-full bg-rose" style={{ width: `${d.pct}%` }} />
                </span>
                <span className="w-8 text-right">{d.pct}%</span>
              </li>
            ))}
          </ul>
        </div>

        <ul className="divide-y divide-line border-y border-line">
          {reviews.map((r) => (
            <li key={r.id} className="py-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Stars value={r.rating} />
                <span className="text-sm font-medium text-ink">{r.title}</span>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/85">{r.body}</p>
              <p className="mt-3 flex items-center gap-2 text-xs text-muted-ink">
                {r.author}
                <span className="flex items-center gap-1 text-emerald-800">
                  <BadgeCheck className="h-3.5 w-3.5" /> Verified buyer
                </span>
                · {r.date}
              </p>
            </li>
          ))}
          <li className="py-4 text-xs text-muted-ink">Demo reviews — written for this frontend preview.</li>
        </ul>
      </div>
    </section>
  );
}
