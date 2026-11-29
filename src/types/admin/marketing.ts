export type DiscountType = "percent" | "flat";

export interface AdminCoupon {
  id: string;
  /** Upper-case code customers type at checkout. */
  code: string;
  description: string;
  type: DiscountType;
  value: number;
  minSubtotal?: number;
  /** Cap for percentage coupons. */
  maxDiscount?: number;
  usageLimit?: number;
  /** yyyy-mm-dd, inclusive. */
  startsAt: string;
  endsAt: string;
  active: boolean;
}

export type OfferKind = "percent" | "flat" | "free-shipping";

export interface AdminOffer {
  id: string;
  name: string;
  description: string;
  kind: OfferKind;
  /** Percent or rupees; unused for free shipping. */
  value: number;
  /** "all", a category slug or a collection id. */
  appliesTo: string;
  /** Short badge text shown on the storefront, e.g. "Festive Sale". */
  badge: string;
  startsAt: string;
  endsAt: string;
  active: boolean;
}

export interface AdminBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  desktopImage: string | null;
  mobileImage: string | null;
  active: boolean;
  /** Lower numbers show first. */
  order: number;
}

export type ReviewStatus = "pending" | "approved" | "hidden";

export interface AdminReview {
  id: string;
  productId: string;
  productName: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  /** yyyy-mm-dd */
  date: string;
  status: ReviewStatus;
  verified: boolean;
}

/** Lifecycle shown in tables, derived from the dates and the on/off switch. */
export type ScheduleStatus = "active" | "scheduled" | "expired" | "inactive";

export function scheduleStatus(item: { active: boolean; startsAt: string; endsAt: string }, today: string): ScheduleStatus {
  if (!item.active) return "inactive";
  if (item.endsAt < today) return "expired";
  if (item.startsAt > today) return "scheduled";
  return "active";
}
