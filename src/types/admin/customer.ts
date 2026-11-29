import type { ShippingAddress } from "./order";

export type CustomerType = "retail" | "wholesale";

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: CustomerType;
  /** ISO date. */
  joinedAt: string;
  addresses: ShippingAddress[];
  notes: string;
  /** Wholesale accounts only. */
  businessName?: string;
  gstin?: string;
  contactPerson?: string;
  status?: "active" | "inactive";
}

export type EnquiryStatus = "new" | "contacted" | "approved" | "rejected";

export interface WholesaleEnquiry {
  id: string;
  businessName: string;
  contactPerson: string;
  email: string;
  phone: string;
  city: string;
  requestedProducts: string[];
  quantity: number;
  /** ISO date. */
  date: string;
  status: EnquiryStatus;
  message: string;
}
