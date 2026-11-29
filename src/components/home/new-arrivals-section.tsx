import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { T } from "@/components/common/t";
import { ProductGrid } from "@/components/products/product-grid";
import { Button } from "@/components/ui/button";
import { getNewArrivals } from "@/lib/products";
import Link from "next/link";

export function NewArrivalsSection() {
  const items = getNewArrivals(8);
  return (
    <section className="bg-canvas pb-16 sm:pb-24">
      <Container>
        <SectionHeading
          eyebrow="Just landed"
          title={<T k="section.newArrivals" />}
          description="Fresh drapes and statement lehengas, added this season."
        />
        <Reveal>
          <ProductGrid products={items} />
        </Reveal>
        <div className="mt-12 text-center">
          <Button asChild variant="brand-outline" size="cta">
            <Link href="/category/new-arrivals">
              <T k="common.viewAll" />
            </Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
