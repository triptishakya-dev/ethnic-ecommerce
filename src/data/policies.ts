export interface PolicySection {
  id: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: { head: string[]; rows: string[][] };
}

export interface PolicyDoc {
  title: string;
  eyebrow: string;
  description: string;
  updated: string;
  sections: PolicySection[];
}

const UPDATED = "1 November 2026";

export const shippingPolicy: PolicyDoc = {
  title: "Shipping Policy",
  eyebrow: "Delivery",
  description: "How, when and where we deliver your order — and what it costs.",
  updated: UPDATED,
  sections: [
    {
      id: "coverage",
      heading: "Where we deliver",
      paragraphs: [
        "We deliver to every serviceable PIN code across India through our courier partners. International shipping is not available at the moment.",
        "Enter your PIN code on any product page to check serviceability and an estimated delivery window before you order.",
      ],
    },
    {
      id: "processing",
      heading: "Order processing",
      paragraphs: [
        "Ready-to-ship pieces are quality-checked, steamed and packed within 1–2 business days of your order.",
        "Made-to-order bridal pieces and pieces with stitching services take 10–15 business days. The estimate is shown on the product page and in your order confirmation.",
      ],
    },
    {
      id: "timelines",
      heading: "Delivery timelines & charges",
      table: {
        head: ["Method", "Estimated time", "Charge"],
        rows: [
          ["Standard — metro cities", "3–5 business days", "Free above ₹2,999, else ₹149"],
          ["Standard — rest of India", "5–8 business days", "Free above ₹2,999, else ₹149"],
          ["Express (select PIN codes)", "2–3 business days", "₹250"],
          ["North-East & remote areas", "7–10 business days", "Free above ₹2,999, else ₹149"],
        ],
      },
      paragraphs: ["Timelines start from dispatch, not from the order date, and exclude Sundays and public holidays."],
    },
    {
      id: "tracking",
      heading: "Tracking your order",
      bullets: [
        "You'll receive a tracking link by SMS and email once your order ships.",
        "You can also check status any time on the Track Order page using your order ID.",
        "Our WhatsApp team can chase a delayed parcel with the courier on your behalf.",
      ],
    },
    {
      id: "delivery",
      heading: "Delivery attempts & damaged parcels",
      paragraphs: [
        "Couriers make up to three delivery attempts. After that the parcel returns to us and we'll contact you to reship (shipping may be charged again).",
        "Please film a short unboxing video if a parcel looks tampered with or damaged, and message us within 48 hours. We'll arrange a replacement or refund.",
      ],
    },
    {
      id: "cod",
      heading: "Cash on delivery",
      paragraphs: [
        "Cash on delivery is available on orders up to ₹15,000 in selected PIN codes. Please keep the exact amount ready for the delivery partner.",
      ],
    },
  ],
};

export const returnPolicy: PolicyDoc = {
  title: "Return & Exchange Policy",
  eyebrow: "Easy returns",
  description: "Seven days to change your mind. Here's exactly how returns, exchanges and refunds work.",
  updated: UPDATED,
  sections: [
    {
      id: "eligibility",
      heading: "What can be returned",
      paragraphs: ["You can return most ready-to-ship items within 7 days of delivery, provided they are:"],
      bullets: [
        "Unworn, unwashed and unaltered, with all tags and packaging intact.",
        "Free of perfume, makeup, turmeric or other stains.",
        "Returned with the original invoice and any free gifts that came with the order.",
      ],
    },
    {
      id: "non-returnable",
      heading: "What can't be returned",
      bullets: [
        "Made-to-order and customised bridal pieces.",
        "Sarees with a stitched blouse, or any piece altered after delivery.",
        "Items bought on final-sale or clearance offers (marked at checkout).",
        "Dupattas with fall, pico or edging done at your request.",
      ],
    },
    {
      id: "how",
      heading: "How to start a return",
      bullets: [
        "Message us on WhatsApp or email with your order ID and a short reason, within 7 days of delivery.",
        "We'll confirm eligibility and arrange a reverse pickup from your address at no charge (select PIN codes), or share a prepaid label.",
        "Pack the item in its original packaging. Our courier will collect it.",
        "Once it reaches us and passes inspection, we process your refund or exchange.",
      ],
    },
    {
      id: "refunds",
      heading: "Refunds",
      paragraphs: [
        "Approved refunds go back to your original payment method within 5–7 business days. Cash-on-delivery orders are refunded by bank transfer or store credit — your choice.",
        "Original shipping fees are non-refundable unless the return is due to our error.",
      ],
    },
    {
      id: "exchanges",
      heading: "Exchanges",
      paragraphs: [
        "Prefer a different colour or piece? Ask for an exchange instead of a refund. If the new item costs more you pay the difference; if it costs less we issue store credit for the balance.",
      ],
    },
    {
      id: "wrong",
      heading: "Wrong or damaged items",
      paragraphs: [
        "If you received the wrong item or it's damaged, tell us within 48 hours with photos or a short unboxing video. We'll arrange a free pickup and send a replacement or full refund.",
      ],
    },
    {
      id: "cancellations",
      heading: "Cancellations",
      paragraphs: [
        "Orders can be cancelled free of charge until they are dispatched. Made-to-order pieces can be cancelled within 12 hours of purchase.",
      ],
    },
  ],
};

export const privacyPolicy: PolicyDoc = {
  title: "Privacy Policy",
  eyebrow: "Your data",
  description: "What information we collect, why we collect it and the choices you have.",
  updated: UPDATED,
  sections: [
    {
      id: "collect",
      heading: "Information we collect",
      bullets: [
        "Details you give us: name, email, phone number, delivery address and order history.",
        "Messages you send through the contact, wholesale and WhatsApp channels.",
        "Basic device and usage data (browser type, pages viewed) to keep the site working well.",
      ],
      paragraphs: ["We never store full card numbers. Payments are handled by regulated payment partners."],
    },
    {
      id: "use",
      heading: "How we use it",
      bullets: [
        "To process, ship and support your orders.",
        "To answer questions and resolve problems.",
        "To send offers and new-arrival notes, only if you opt in. You can unsubscribe at any time.",
        "To prevent fraud and improve the store.",
      ],
    },
    {
      id: "storage",
      heading: "Cookies & local storage",
      paragraphs: [
        "This site stores your cart, wishlist and language preference in your browser's local storage so they're there when you return. That data stays on your device and is not sent to us.",
        "You can clear it at any time from your browser settings. Doing so will empty your cart and wishlist.",
      ],
    },
    {
      id: "sharing",
      heading: "Who we share it with",
      paragraphs: [
        "We share only what's necessary with courier partners, payment providers and support tools to fulfil your order. We do not sell your personal information.",
      ],
    },
    {
      id: "security",
      heading: "Security",
      paragraphs: [
        "We use industry-standard safeguards, including encrypted connections, to protect your information. No system is perfectly secure, so please use a strong, unique password.",
      ],
    },
    {
      id: "rights",
      heading: "Your choices",
      bullets: [
        "Ask to see, correct or delete the personal data we hold about you.",
        "Opt out of marketing messages using the link in any email or by messaging us.",
        "Withdraw consent for optional data use at any time.",
      ],
    },
    {
      id: "contact",
      heading: "Contact",
      paragraphs: ["Questions about privacy? Write to us at the email address listed on our Contact page."],
    },
  ],
};

export const terms: PolicyDoc = {
  title: "Terms & Conditions",
  eyebrow: "The fine print",
  description: "The terms that apply when you browse or buy from our boutique.",
  updated: UPDATED,
  sections: [
    {
      id: "acceptance",
      heading: "Acceptance of terms",
      paragraphs: ["By using this website or placing an order, you agree to these terms. If you don't agree, please don't use the site."],
    },
    {
      id: "products",
      heading: "Products & colours",
      paragraphs: [
        "Handloom and handcrafted pieces have natural variations in weave, texture and dye. These are signs of authenticity, not defects.",
        "We photograph every piece carefully, but colours may look slightly different on your screen.",
      ],
    },
    {
      id: "pricing",
      heading: "Pricing & payment",
      bullets: [
        "All prices are in Indian Rupees and include applicable taxes unless stated otherwise.",
        "We may change prices and offers at any time; the price at checkout applies to your order.",
        "Coupons can't be combined unless stated, and may have minimum order values or caps.",
      ],
    },
    {
      id: "orders",
      heading: "Orders & availability",
      paragraphs: [
        "Placing an order is an offer to buy. We may decline or cancel an order for stock, pricing or fraud-prevention reasons, in which case you'll be refunded in full.",
      ],
    },
    {
      id: "shipping-returns",
      heading: "Shipping & returns",
      paragraphs: ["Our Shipping Policy and Return Policy form part of these terms."],
    },
    {
      id: "wholesale",
      heading: "Wholesale orders",
      paragraphs: [
        "Wholesale orders are subject to a minimum order quantity, advance payment and separate terms shared with your quotation.",
      ],
    },
    {
      id: "ip",
      heading: "Intellectual property",
      paragraphs: [
        "All content on this site — including text, designs and photographs — belongs to us or our licensors. You may not copy or reuse it without written permission.",
      ],
    },
    {
      id: "liability",
      heading: "Limitation of liability",
      paragraphs: [
        "To the extent permitted by law, we are not liable for indirect or consequential losses. Our total liability for any order is limited to the amount you paid for it.",
      ],
    },
    {
      id: "law",
      heading: "Governing law",
      paragraphs: ["These terms are governed by the laws of India. Courts in New Delhi have exclusive jurisdiction."],
    },
    {
      id: "changes",
      heading: "Changes to these terms",
      paragraphs: ["We may update these terms from time to time. Continued use of the site means you accept the updated terms."],
    },
  ],
};
