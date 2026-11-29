import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { Container } from "@/components/common/container";
import { SearchView } from "@/components/search/search-view";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
      <h1 className="mb-8 mt-5 text-center font-heading text-4xl text-burgundy sm:mb-10 sm:text-5xl">Search</h1>
      <Suspense fallback={<div className="mx-auto h-14 max-w-2xl animate-pulse bg-ivory" aria-hidden />}>
        <SearchView />
      </Suspense>
    </Container>
  );
}
