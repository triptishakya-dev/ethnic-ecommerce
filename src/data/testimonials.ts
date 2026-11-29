import type { ProductReview } from "@/types/product";

export interface Testimonial {
  id: string;
  name: string;
  city: string;
  rating: number;
  text: string;
  product: string;
}

export const testimonials: Testimonial[] = [
  {
    id: "t-1",
    name: "Ananya Mehta",
    city: "Mumbai",
    rating: 5,
    text: "The Banarasi saree is even more beautiful in person. The zari work is rich and the fall is perfect. I received so many compliments at my cousin's wedding.",
    product: "Gulab Banarasi Silk Saree",
  },
  {
    id: "t-2",
    name: "Ritika Sharma",
    city: "Jaipur",
    rating: 5,
    text: "I ordered my sister's bridal lehenga here and it was flawless — the embroidery, the fit, the packaging. Customer support on WhatsApp was quick and kind throughout.",
    product: "Royal Crimson Bridal Lehenga",
  },
  {
    id: "t-3",
    name: "Priya Nair",
    city: "Bengaluru",
    rating: 4,
    text: "Lovely Chanderi dupatta, sheer and light. Colour matched the photos exactly. Delivery was a day early, which is rare. Will definitely shop again.",
    product: "Indigo Chanderi Dupatta",
  },
];

const reviewPool: Omit<ProductReview, "id">[] = [
  { author: "Meera K.", rating: 5, title: "Exactly as pictured", body: "The colour and finish are true to the photos. Fabric feels premium and the packing was careful.", date: "2026-11-02" },
  { author: "Shalini R.", rating: 5, title: "Worth every rupee", body: "Beautiful craftsmanship. I wore it to a family wedding and received endless compliments.", date: "2026-10-21" },
  { author: "Divya P.", rating: 4, title: "Lovely, slightly heavy", body: "Gorgeous piece. A touch heavier than I expected, but it drapes wonderfully.", date: "2026-10-09" },
  { author: "Kavya S.", rating: 5, title: "Perfect for the festive season", body: "Rich colours and a lovely fall. Matched my jewellery beautifully.", date: "2026-09-27" },
  { author: "Nisha T.", rating: 4, title: "Great quality", body: "Stitching and detailing are neat. Delivery took four days to Pune.", date: "2026-09-15" },
];

/** Deterministic, product-specific reviews for the demo. */
export function getReviewsFor(productId: string): ProductReview[] {
  const seed = Number(productId.replace(/\D/g, "")) || 0;
  return Array.from({ length: 3 }, (_, i) => {
    const r = reviewPool[(seed + i) % reviewPool.length];
    return { ...r, id: `${productId}-r${i + 1}` };
  });
}
