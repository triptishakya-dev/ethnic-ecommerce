import Link from "next/link";
import { Container } from "@/components/common/container";
import { StoreShell } from "@/components/layout/store-shell";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <StoreShell>
      <Container className="flex flex-col items-center py-20 text-center sm:py-32">
        <p className="font-heading text-8xl text-rose/60 sm:text-9xl">404</p>
        <h1 className="mt-4 font-heading text-3xl text-burgundy sm:text-4xl">This page has slipped out of the drape</h1>
        <p className="mt-3 max-w-md text-muted-ink">
          The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s get you back to something beautiful.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="brand" size="cta">
            <Link href="/">Back to home</Link>
          </Button>
          <Button asChild variant="brand-outline" size="cta">
            <Link href="/category/all">Browse the boutique</Link>
          </Button>
        </div>
      </Container>
    </StoreShell>
  );
}
