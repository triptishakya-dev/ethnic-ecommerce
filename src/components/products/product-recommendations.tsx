import { SectionHeading } from "@/components/common/section-heading";
import { getRelatedProducts } from "@/lib/products";
import type { Product } from "@/types/product";
import { ProductGrid } from "./product-grid";

export function ProductRecommendations({ product }: { product: Product }) {
  const related = getRelatedProducts(product, 4);
  return (
    <section aria-labelledby="related-heading">
      <SectionHeading
        eyebrow="You may also love"
        title="Related products"
        align="left"
        className="mb-8 sm:mb-10"
        action={{ label: "View all", href: `/category/${product.category}` }}
      />
      <span id="related-heading" className="sr-only">
        Related products
      </span>
      <ProductGrid products={related} columns={4} />
    </section>
  );
}
