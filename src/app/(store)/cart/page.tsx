import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { Container } from "@/components/common/container";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = { title: "Shopping Cart" };

export default function CartPage() {
  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
      <h1 className="mb-8 mt-5 font-heading text-4xl text-burgundy sm:mb-10 sm:text-5xl">Shopping cart</h1>
      <CartView />
    </Container>
  );
}
