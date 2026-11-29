import { formatPrice } from "@/lib/format-price";
import { cn } from "@/lib/utils";

interface ProductPriceProps {
  price: number;
  mrp: number;
  discount: number;
  size?: "sm" | "lg";
  className?: string;
}

export function ProductPrice({ price, mrp, discount, size = "sm", className }: ProductPriceProps) {
  const hasDiscount = discount > 0 && mrp > price;
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span className={cn("font-semibold text-ink", size === "lg" ? "text-2xl" : "text-[15px]")}>
        {formatPrice(price)}
      </span>
      {hasDiscount && (
        <>
          <span className={cn("text-muted-ink line-through", size === "lg" ? "text-base" : "text-[13px]")}>
            <span className="sr-only">MRP </span>
            {formatPrice(mrp)}
          </span>
          <span className={cn("font-medium text-burgundy", size === "lg" ? "text-sm" : "text-xs")}>
            {discount}% off
          </span>
        </>
      )}
    </div>
  );
}
