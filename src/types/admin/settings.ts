export type LanguageCode = "en" | "hi" | "te";

export interface GeneralSettings {
  storeName: string;
  tagline: string;
  email: string;
  phone: string;
  /** Digits only, with country code. */
  whatsapp: string;
  address: string;
  timezone: string;
}

export interface LanguageSettings {
  enabled: Record<LanguageCode, boolean>;
  defaultLanguage: LanguageCode;
}

export interface ShippingSettings {
  flatFee: number;
  freeThreshold: number;
  minDays: number;
  maxDays: number;
  /** Comma/space separated 6-digit PIN codes. Empty means every PIN code in India. */
  restrictedPins: string;
  expressEnabled: boolean;
  expressFee: number;
}

export interface PaymentSettings {
  upi: boolean;
  card: boolean;
  netbanking: boolean;
  cod: boolean;
  codMaxOrder: number;
}

export interface TaxSettings {
  legalName: string;
  gstin: string;
  state: string;
  invoicePrefix: string;
  defaultGstRate: number;
  pricesIncludeGst: boolean;
}

export type PolicyKey = "about" | "contact" | "faqs" | "shipping" | "returns" | "privacy" | "terms";

export type PolicySettings = Record<PolicyKey, string>;

export interface AdminSettings {
  id: "settings";
  general: GeneralSettings;
  languages: LanguageSettings;
  shipping: ShippingSettings;
  payments: PaymentSettings;
  tax: TaxSettings;
  policies: PolicySettings;
}
