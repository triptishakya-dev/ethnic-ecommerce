import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { Container } from "@/components/common/container";
import { WishlistView } from "@/components/cart/wishlist-view";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Wishlist" }]} />
      <h1 className="mb-8 mt-5 font-heading text-4xl text-burgundy sm:mb-10 sm:text-5xl">Your wishlist</h1>
      <WishlistView />
    </Container>
  );
}
