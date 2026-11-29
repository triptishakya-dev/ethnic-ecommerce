export interface CartLine {
  productId: string;
  quantity: number;
}

export interface Coupon {
  code: string;
  description: string;
  type: "percent" | "flat";
  value: number;
  /** Minimum cart subtotal (INR) required. */
  minSubtotal?: number;
  /** Cap on the discount amount (INR) for percent coupons. */
  maxDiscount?: number;
}

export type CouponResult =
  | { ok: true; coupon: Coupon }
  | { ok: false; message: string };
