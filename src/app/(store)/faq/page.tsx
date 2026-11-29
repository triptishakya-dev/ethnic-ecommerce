import type { Metadata } from "next";
import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import { FaqView } from "@/components/pages/faq-view";

export const metadata: Metadata = { title: "FAQs" };

export default function FaqPage() {
  return (
    <>
      <PageHeader
        title="Frequently asked questions"
        eyebrow="Help centre"
        description="Quick answers about orders, shipping, returns and caring for your pieces."
        crumbs={[{ label: "Home", href: "/" }, { label: "FAQs" }]}
      />
      <Container className="py-10 sm:py-16">
        <FaqView />
      </Container>
    </>
  );
}
