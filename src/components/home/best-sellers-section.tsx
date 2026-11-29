import Link from "next/link";
import { Container } from "@/components/common/container";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/common/section-heading";
import { T } from "@/components/common/t";
import { ProductGrid } from "@/components/products/product-grid";
import { getBestSellers } from "@/lib/products";

export function BestSellersSection() {
  const items = getBestSellers(6);
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          align="left"
          eyebrow="Loved by you"
          title={<T k="section.bestSellers" />}
          description="The pieces our customers return to, wear again and recommend."
          action={{ label: <T k="common.viewAll" />, href: "/category/all?sort=best-sellers" }}
        />
        <Reveal>
          <ProductGrid products={items} columns={3} />
        </Reveal>
        <p className="mt-10 text-center text-sm text-muted-ink">
          Can&apos;t decide?{" "}
          <Link href="/contact" className="font-medium text-burgundy underline underline-offset-4">
            Ask our stylists
          </Link>
        </p>
      </Container>
    </section>
  );
}
