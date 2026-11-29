import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";
import { ProductCard } from "./product-card";

interface ProductGridProps {
  products: Product[];
  /** Columns from the `lg` breakpoint up. */
  columns?: 3 | 4;
  /** Number of leading cards to load eagerly. */
  priorityCount?: number;
  className?: string;
}

export function ProductGrid({ products, columns = 4, priorityCount = 0, className }: ProductGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-10",
        columns === 4 ? "lg:grid-cols-4 lg:gap-x-6" : "lg:grid-cols-3 lg:gap-x-8",
        className,
      )}
    >
      {products.map((p, i) => (
        <ProductCard
          key={p.id}
          product={p}
          priority={i < priorityCount}
          sizes={
            columns === 4
              ? "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              : "(min-width: 1024px) 33vw, (min-width: 640px) 33vw, 50vw"
          }
        />
      ))}
    </div>
  );
}
