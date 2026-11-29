import { Suspense, type ReactNode } from "react";
import { AnnouncementBar } from "./announcement-bar";
import { Footer } from "./footer";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { Navbar } from "./navbar";
import { WhatsAppFloat } from "./whatsapp-float";

/** Storefront chrome (announcement bar, navbar, footer...). Admin routes do not use it. */
export function StoreShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-burgundy focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <Suspense fallback={null}>
        <MobileBottomNav />
      </Suspense>
      <WhatsAppFloat />
    </>
  );
}
