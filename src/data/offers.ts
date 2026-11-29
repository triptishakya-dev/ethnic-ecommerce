import type { Coupon } from "@/types/cart";

/** Demo coupons — validated purely on the client. */
export const coupons: Coupon[] = [
  {
    code: "FESTIVE10",
    description: "10% off your order (up to ₹3,000)",
    type: "percent",
    value: 10,
    maxDiscount: 3000,
  },
  {
    code: "WELCOME500",
    description: "₹500 off orders above ₹3,999",
    type: "flat",
    value: 500,
    minSubtotal: 3999,
  },
  {
    code: "BRIDAL15",
    description: "15% off orders above ₹20,000 (up to ₹5,000)",
    type: "percent",
    value: 15,
    minSubtotal: 20000,
    maxDiscount: 5000,
  },
];

export const announcements = [
  "Free shipping across India on orders above ₹2,999",
  "Festive offer: use code FESTIVE10 for 10% off",
  "Shop retail or wholesale — bulk enquiries welcome",
];
