import type { Metadata } from "next";
import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import { AccountView } from "@/components/pages/account-view";

export const metadata: Metadata = { title: "My Account" };

export default function AccountPage() {
  return (
    <>
      <PageHeader
        title="My account"
        eyebrow="Account"
        description="Orders, addresses and details in one place."
        crumbs={[{ label: "Home", href: "/" }, { label: "Account" }]}
      />
      <Container className="py-10 sm:py-16">
        <AccountView />
      </Container>
    </>
  );
}
