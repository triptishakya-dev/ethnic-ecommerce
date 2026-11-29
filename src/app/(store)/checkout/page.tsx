import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { Container } from "@/components/common/container";
import { CheckoutView } from "@/components/cart/checkout-view";

export const metadata: Metadata = { title: "Checkout (Demo)" };

export default function CheckoutPage() {
  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <h1 className="mb-8 mt-5 font-heading text-4xl text-burgundy sm:mb-10 sm:text-5xl">Checkout</h1>
      <CheckoutView />
    </Container>
  );
}
