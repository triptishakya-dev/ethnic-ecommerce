import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/common/container";
import { ListingHeader } from "@/components/products/listing-header";
import { ListingSkeleton, ProductListing } from "@/components/products/product-listing";
import { collections, getCollection } from "@/data/collections";
import { getProductsByCollection } from "@/lib/products";

export function generateStaticParams() {
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (!collection) return {};
  return { title: collection.name, description: collection.description };
}

async function CollectionContent({ params }: { params: PageProps<"/collections/[slug]">["params"] }) {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (!collection) notFound();

  const products = getProductsByCollection(slug);

  return (
    <>
      <ListingHeader
        title={collection.name}
        eyebrow={collection.tagline}
        description={collection.description}
        image={collection.image}
        total={products.length}
        crumbs={[{ label: "Home", href: "/" }, { label: "Collections" }, { label: collection.name }]}
      />
      <Container className="py-8 sm:py-12">
        <nav aria-label="Other collections" className="mb-8 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {collections.map((c) => (
            <Link
              key={c.slug}
              href={`/collections/${c.slug}`}
              aria-current={c.slug === slug ? "page" : undefined}
              className={
                c.slug === slug
                  ? "shrink-0 rounded-full bg-burgundy px-4 py-2 text-sm text-white"
                  : "shrink-0 rounded-full border border-line px-4 py-2 text-sm text-ink/80 hover:border-burgundy"
              }
            >
              {c.name}
            </Link>
          ))}
        </nav>
        <Suspense fallback={<ListingSkeleton />}>
          <ProductListing products={products} />
        </Suspense>
      </Container>
    </>
  );
}

export default function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  return (
    <Suspense
      fallback={
        <Container className="py-12">
          <ListingSkeleton />
        </Container>
      }
    >
      <CollectionContent params={params} />
    </Suspense>
  );
}
