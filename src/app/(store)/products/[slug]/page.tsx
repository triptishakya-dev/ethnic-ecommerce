import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { Container } from "@/components/common/container";
import { ProductDetails } from "@/components/products/product-details";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductRecommendations } from "@/components/products/product-recommendations";
import { ProductReviews } from "@/components/products/product-reviews";
import { ProductTabs } from "@/components/products/product-tabs";
import { ProductVideo } from "@/components/products/product-video";
import { getCategory } from "@/data/categories";
import { getProductBySlug, getProductStaticParams } from "@/lib/products";

export function generateStaticParams() {
  return getProductStaticParams();
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return {};
  return {
    title: product.name,
    description: product.description.slice(0, 155),
    openGraph: { title: product.name, images: [product.images[0]] },
  };
}

async function ProductContent({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const category = getCategory(product.category);
  const badge = product.isBestSeller ? "Best Seller" : product.isNewArrival ? "New" : undefined;

  return (
    <Container className="py-6 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: category?.name ?? "Shop", href: `/category/${product.category}` },
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 lg:col-span-7">
          <div className="lg:sticky lg:top-28">
            <ProductGallery images={product.images} name={product.name} badge={badge} />
          </div>
        </div>
        <div className="min-w-0 lg:col-span-5">
          <ProductDetails product={product} />
        </div>
      </div>

      <div className="mt-16 sm:mt-20">
        <ProductTabs product={product} />
      </div>

      {product.videoUrl && (
        <div className="mt-16 sm:mt-24">
          <ProductVideo poster={product.images[1] ?? product.images[0]} name={product.name} />
        </div>
      )}

      <div className="mt-16 sm:mt-24">
        <ProductReviews product={product} />
      </div>

      <div className="mt-16 sm:mt-24">
        <ProductRecommendations product={product} />
      </div>
    </Container>
  );
}

function ProductSkeleton() {
  return (
    <Container className="py-10">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="aspect-[4/5] animate-pulse bg-ivory lg:col-span-7" />
        <div className="space-y-4 lg:col-span-5">
          <div className="h-5 w-1/3 animate-pulse bg-ivory" />
          <div className="h-10 w-3/4 animate-pulse bg-ivory" />
          <div className="h-24 animate-pulse bg-ivory" />
        </div>
      </div>
    </Container>
  );
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}
