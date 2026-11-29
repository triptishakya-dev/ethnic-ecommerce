import { landscape, portrait } from "@/data/images";
import { createDemoCollection } from "@/lib/admin/demo-storage";
import { adminProductSeed } from "./products";
import { adminCustomerSeed } from "./customers";
import type { AdminBanner, AdminCoupon, AdminOffer, AdminReview, ReviewStatus } from "@/types/admin/marketing";

/** Everything here is fictional demo data. Dates are relative to the fixed demo "today" (2026-11-29). */

export const couponSeed: AdminCoupon[] = [
  { id: "CPN-1", code: "WELCOME10", description: "10% off for first-time customers (up to ₹1,000)", type: "percent", value: 10, maxDiscount: 1000, startsAt: "2026-01-01", endsAt: "2026-12-31", active: true },
  { id: "CPN-2", code: "FESTIVE15", description: "15% off festive orders (up to ₹3,000)", type: "percent", value: 15, maxDiscount: 3000, usageLimit: 500, startsAt: "2026-10-15", endsAt: "2026-12-15", active: true },
  { id: "CPN-3", code: "ETHNIC500", description: "₹500 off orders above ₹4,000", type: "flat", value: 500, minSubtotal: 4000, startsAt: "2026-06-01", endsAt: "2026-12-31", active: true },
  { id: "CPN-4", code: "WEDDING20", description: "20% off wedding-season orders above ₹15,000", type: "percent", value: 20, minSubtotal: 15000, maxDiscount: 6000, usageLimit: 100, startsAt: "2026-12-01", endsAt: "2027-02-28", active: true },
  { id: "CPN-5", code: "MONSOON12", description: "12% off monsoon sale", type: "percent", value: 12, maxDiscount: 1500, startsAt: "2026-07-01", endsAt: "2026-08-31", active: true },
  { id: "CPN-6", code: "VIP1000", description: "₹1,000 off for loyalty members", type: "flat", value: 1000, minSubtotal: 8000, startsAt: "2026-03-01", endsAt: "2026-12-31", active: false },
];

export const couponsDemo = createDemoCollection<AdminCoupon>("coupons", couponSeed);

export const offerSeed: AdminOffer[] = [
  { id: "OFR-1", name: "Festive Saree Sale", description: "10% off all sarees through the festive season.", kind: "percent", value: 10, appliesTo: "sarees", badge: "Festive Sale", startsAt: "2026-11-01", endsAt: "2026-12-15", active: true },
  { id: "OFR-2", name: "Free shipping over ₹2,999", description: "Complimentary delivery across India.", kind: "free-shipping", value: 0, appliesTo: "all", badge: "Free Shipping", startsAt: "2026-01-01", endsAt: "2026-12-31", active: true },
  { id: "OFR-3", name: "Bridal Lehenga Offer", description: "₹2,000 off bridal lehengas.", kind: "flat", value: 2000, appliesTo: "bridal-collection", badge: "Bridal Offer", startsAt: "2026-12-05", endsAt: "2027-01-31", active: true },
  { id: "OFR-4", name: "Dupatta Clearance", description: "20% off selected dupattas.", kind: "percent", value: 20, appliesTo: "dupattas", badge: "Clearance", startsAt: "2026-08-01", endsAt: "2026-09-30", active: true },
  { id: "OFR-5", name: "Pastel Edit Preview", description: "Early-bird 5% off the pastel edit.", kind: "percent", value: 5, appliesTo: "pastel-collection", badge: "Preview", startsAt: "2026-11-01", endsAt: "2026-12-31", active: false },
];

export const offersDemo = createDemoCollection<AdminOffer>("offers", offerSeed);

export const bannerSeed: AdminBanner[] = [
  { id: "BNR-1", title: "The Festive Edit", subtitle: "Jewel-toned silks and statement lehengas for the season.", ctaLabel: "Shop festive", ctaHref: "/collections/festive-glamour", desktopImage: landscape("yellowMaroon", 1600), mobileImage: portrait("yellowMaroon", 700), active: true, order: 1 },
  { id: "BNR-2", title: "Bridal Couture", subtitle: "Heirloom embroidery for the big day.", ctaLabel: "Explore bridal", ctaHref: "/collections/royal-bridal", desktopImage: landscape("brideRedVeil", 1600), mobileImage: portrait("brideRedVeil", 700), active: true, order: 2 },
  { id: "BNR-3", title: "Banarasi, Reimagined", subtitle: "Handwoven zari in modern colours.", ctaLabel: "View sarees", ctaHref: "/category/sarees", desktopImage: landscape("goldFloralSari", 1600), mobileImage: portrait("goldFloralSari", 700), active: true, order: 3 },
  { id: "BNR-4", title: "Pastel Dreams", subtitle: "Soft organza and chanderi for daytime celebrations.", ctaLabel: "Shop pastels", ctaHref: "/collections/pastel-dreams", desktopImage: landscape("pinkBlueSari", 1600), mobileImage: portrait("pinkBlueSari", 700), active: false, order: 4 },
];

export const bannersDemo = createDemoCollection<AdminBanner>("banners", bannerSeed);

const TEXTS: { rating: number; title: string; body: string }[] = [
  { rating: 5, title: "Even prettier in person", body: "The fabric feels luxurious and the colour matched the photos exactly. Got compliments all evening." },
  { rating: 5, title: "Perfect for the wedding", body: "Wore it for my cousin's sangeet. The fit and the drape were flawless, and delivery was on time." },
  { rating: 4, title: "Lovely, slightly long", body: "Beautiful work and rich colour. The length needed a small alteration but I'd happily buy again." },
  { rating: 3, title: "Nice, but colour a touch darker", body: "Good quality overall. The shade is a little deeper than the website photo." },
  { rating: 5, title: "Worth every rupee", body: "Excellent finishing, no loose threads, and the packaging was elegant." },
  { rating: 2, title: "Smaller than expected", body: "The piece is pretty but the sizing runs small. Customer care was helpful with the exchange." },
  { rating: 4, title: "Great value", body: "Good fabric for the price. Would love more colour options." },
  { rating: 5, title: "Stunning zari work", body: "The detailing is exquisite. My mother-in-law asked where I got it from!" },
  { rating: 1, title: "Not as described", body: "The embroidery looked different from the pictures. Requesting a return." },
  { rating: 4, title: "Soft and comfortable", body: "Comfortable to wear for hours. The dupatta is light and drapes well." },
  { rating: 5, title: "Gift she loved", body: "Bought this for my sister's birthday and she was delighted. Fast shipping too." },
  { rating: 3, title: "Decent", body: "Looks good, though the stitching on the border could be neater." },
];

const STATUSES: ReviewStatus[] = ["approved", "approved", "pending", "approved", "approved", "pending", "approved", "approved", "hidden", "approved", "pending", "approved"];

const retail = adminCustomerSeed.filter((c) => c.type === "retail");
const live = adminProductSeed.filter((p) => p.active);

export const reviewSeed: AdminReview[] = TEXTS.map((t, i) => {
  const product = live[(i * 3) % live.length];
  const author = retail[(i * 5) % retail.length];
  const day = 28 - i * 2;
  return {
    id: `REV-${7001 + i}`,
    productId: product.id,
    productName: product.name,
    author: author.name,
    rating: t.rating,
    title: t.title,
    body: t.body,
    date: `2026-11-${String(Math.max(day, 1)).padStart(2, "0")}`,
    status: STATUSES[i],
    verified: i % 4 !== 3,
  };
});

export const reviewsDemo = createDemoCollection<AdminReview>("reviews", reviewSeed);
