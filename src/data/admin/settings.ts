import { privacyPolicy, returnPolicy, shippingPolicy, terms, type PolicyDoc } from "@/data/policies";
import { faqGroups } from "@/data/faqs";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/constants";
import { createDemoValue } from "@/lib/admin/demo-storage";
import type { AdminSettings, PolicyKey } from "@/types/admin/settings";

/** Plain-text version of a storefront policy so it can be edited in a textarea. */
function toText(doc: PolicyDoc): string {
  return doc.sections
    .map((s) => [s.heading, ...(s.paragraphs ?? []), ...(s.bullets ?? []).map((b) => `• ${b}`)].join("\n"))
    .join("\n\n");
}

const faqText = faqGroups.map((g) => [g.label, ...g.items.map((i) => `Q: ${i.q}\nA: ${i.a}`)].join("\n\n")).join("\n\n");

export const POLICY_LABELS: Record<PolicyKey, string> = {
  about: "About us",
  contact: "Contact",
  faqs: "FAQs",
  shipping: "Shipping policy",
  returns: "Return & exchange policy",
  privacy: "Privacy policy",
  terms: "Terms & conditions",
};

/** All values are fictional placeholders. */
export const settingsDefaults: AdminSettings = {
  id: "settings",
  general: {
    storeName: "Demo Ethnic Boutique",
    tagline: "Handpicked sarees, lehengas and dupattas from across India",
    email: "hello@demo.example",
    phone: "+91 98765 43210",
    whatsapp: "919876543210",
    address: "12, Heritage Lane, Chandni Chowk, New Delhi 110006, India",
    timezone: "Asia/Kolkata",
  },
  languages: { enabled: { en: true, hi: true, te: false }, defaultLanguage: "en" },
  shipping: { flatFee: SHIPPING_FEE, freeThreshold: FREE_SHIPPING_THRESHOLD, minDays: 3, maxDays: 7, restrictedPins: "", expressEnabled: true, expressFee: 299 },
  payments: { upi: true, card: true, netbanking: true, cod: true, codMaxOrder: 20000 },
  tax: { legalName: "Demo Ethnic Boutique", gstin: "07DEMOA0000A1Z5", state: "Delhi", invoicePrefix: "INV-2026-", defaultGstRate: 5, pricesIncludeGst: true },
  policies: {
    about: "Demo is a fictional boutique. We celebrate Indian weaves and craft — from Banarasi silks to bridal lehengas — and ship them across India.\n\nThis text is placeholder content for the admin demo.",
    contact: "Email: hello@demo.example\nPhone: +91 98765 43210\nHours: Monday to Saturday, 10:00 am to 7:00 pm IST\n\nAddress: 12, Heritage Lane, Chandni Chowk, New Delhi 110006",
    faqs: faqText,
    shipping: toText(shippingPolicy),
    returns: toText(returnPolicy),
    privacy: toText(privacyPolicy),
    terms: toText(terms),
  },
};

export const settingsDemo = createDemoValue<AdminSettings>("settings", settingsDefaults);
