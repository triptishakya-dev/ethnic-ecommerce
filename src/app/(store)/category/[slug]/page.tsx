import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/common/container";
import { ListingHeader } from "@/components/products/listing-header";
import { ListingSkeleton, ProductListing } from "@/components/products/product-listing";
import { categories, getCategory } from "@/data/categories";
import { getProductsByCategory } from "@/lib/products";

const ALL = {
  slug: "all",
  name: "All Collections",
  tagline: "The whole boutique",
  description: "Every saree, lehenga and dupatta in the boutique — filter by occasion, fabric, colour and budget.",
};

function resolve(slug: string) {
  if (slug === "all") return ALL;
  return getCategory(slug);
}

export function generateStaticParams() {
  return [{ slug: "all" }, ...categories.map((c) => ({ slug: c.slug }))];
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = resolve(slug);
  if (!category) return {};
  return { title: category.name, description: category.description };
}

async function CategoryContent({ params }: { params: PageProps<"/category/[slug]">["params"] }) {
  const { slug } = await params;
  const category = resolve(slug);
  if (!category) notFound();

  const products = getProductsByCategory(slug);

  return (
    <>
      <ListingHeader
        title={category.name}
        eyebrow={category.tagline}
        description={category.description}
        total={products.length}
        crumbs={[{ label: "Home", href: "/" }, { label: category.name }]}
      />
      <Container className="py-8 sm:py-12">
        <Suspense fallback={<ListingSkeleton />}>
          <ProductListing products={products} />
        </Suspense>
      </Container>
    </>
  );
}

export default function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  return (
    <Suspense
      fallback={
        <Container className="py-12">
          <ListingSkeleton />
        </Container>
      }
    >
      <CategoryContent params={params} />
    </Suspense>
  );
}
