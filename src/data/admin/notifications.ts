import { createDemoCollection } from "@/lib/admin/demo-storage";
import type { AdminNotification } from "@/types/admin/admin";
import type { BackInStockRequest } from "@/types/admin/inventory";
import { adminCustomerSeed } from "./customers";
import { adminProductSeed } from "./products";

/** Seed feed for the navbar notification dropdown (the full notifications screen is built in Phase 7). */
export const notificationFeed: AdminNotification[] = [
  {
    id: "n-1",
    kind: "order",
    title: "New order AM-10482",
    body: "Ananya Mehta placed an order worth ₹6,299.",
    time: "5 min ago",
    href: "/admin/orders",
    read: false,
  },
  {
    id: "n-2",
    kind: "stock",
    title: "Low stock: Royal Crimson Bridal Lehenga",
    body: "Only 2 units left. Threshold is 3.",
    time: "32 min ago",
    href: "/admin/inventory",
    read: false,
  },
  {
    id: "n-3",
    kind: "enquiry",
    title: "Wholesale enquiry from Rani Boutique",
    body: "Asking for 40 sarees and 12 lehengas.",
    time: "1 hr ago",
    href: "/admin/wholesale?tab=enquiries",
    read: false,
  },
  {
    id: "n-4",
    kind: "review",
    title: "New 5★ review",
    body: "“Even more beautiful in person” on Gulab Banarasi Silk Saree.",
    time: "3 hrs ago",
    href: "/admin/reviews",
    read: true,
  },
  {
    id: "n-5",
    kind: "stock",
    title: "Back-in-stock request",
    body: "3 customers are waiting for Crimson Zari Silk Dupatta.",
    time: "Yesterday",
    href: "/admin/notifications?tab=back-in-stock",
    read: true,
  },
];

/** Older activity shown on the full notifications page (the navbar menu only lists the latest). */
export const notificationHistory: AdminNotification[] = [
  { id: "n-6", kind: "order", title: "Order AM-10518 delivered", body: "Sneha Banerjee's order was marked delivered.", time: "2 days ago", href: "/admin/orders/AM-10518", read: true },
  { id: "n-7", kind: "system", title: "Demo data reset available", body: "You can restore all sample data from the profile menu at any time.", time: "3 days ago", read: true },
  { id: "n-8", kind: "review", title: "Review awaiting moderation", body: "A new review for a Banarasi saree needs approval.", time: "4 days ago", href: "/admin/reviews", read: true },
  { id: "n-9", kind: "order", title: "Return requested", body: "A customer asked to return a lehenga from order AM-10514.", time: "5 days ago", href: "/admin/returns", read: true },
  { id: "n-10", kind: "enquiry", title: "Wholesale enquiry from Udaan Ethnic Studio", body: "Asking for 60 dupattas.", time: "6 days ago", href: "/admin/wholesale?tab=enquiries", read: true },
];

/* ------------------------------ back-in-stock requests ------------------------------ */

const retail = adminCustomerSeed.filter((c) => c.type === "retail");
// Requests cluster on the scarcest products.
const scarce = [...adminProductSeed].sort((a, b) => a.stock - b.stock).slice(0, 5);

export const backInStockSeed: BackInStockRequest[] = scarce.flatMap((p, pi) =>
  Array.from({ length: 4 - Math.min(pi, 2) }, (_, k) => {
    const c = retail[(pi * 4 + k * 3) % retail.length];
    const day = 28 - ((pi * 3 + k * 2) % 20);
    return {
      id: `BIS-${8001 + pi * 4 + k}`,
      productId: p.id,
      productName: p.name,
      name: c.name,
      email: c.email,
      requestedAt: `2026-11-${String(day).padStart(2, "0")}`,
      status: "waiting" as const,
    };
  }),
);

export const backInStockDemo = createDemoCollection<BackInStockRequest>("back-in-stock", backInStockSeed);
