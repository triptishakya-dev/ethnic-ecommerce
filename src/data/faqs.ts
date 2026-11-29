export interface Faq {
  q: string;
  a: string;
}

export interface FaqGroup {
  id: string;
  label: string;
  items: Faq[];
}

export const faqGroups: FaqGroup[] = [
  {
    id: "orders",
    label: "Orders & Shipping",
    items: [
      {
        q: "How long will my order take to arrive?",
        a: "Ready-to-ship pieces dispatch in 1–2 business days and arrive in 3–5 days in metro cities and 5–8 days elsewhere in India. Made-to-order bridal pieces take 10–15 business days before dispatch.",
      },
      {
        q: "Is shipping free?",
        a: "Yes — shipping is free on orders above ₹2,999. Below that a flat ₹149 applies. Express delivery (2–3 days) is ₹250 where available.",
      },
      {
        q: "How can I track my order?",
        a: "Once your order ships we send a tracking link by SMS and email. You can also use the Track Order page with your order ID.",
      },
      {
        q: "Do you ship internationally?",
        a: "Not yet. We currently deliver within India only. Join our newsletter and we'll let you know when international shipping opens.",
      },
    ],
  },
  {
    id: "returns",
    label: "Returns & Exchanges",
    items: [
      {
        q: "What is your return window?",
        a: "You can return unworn items with tags intact within 7 days of delivery. See the Return Policy for the full list of exceptions.",
      },
      {
        q: "Can I exchange a piece for a different colour?",
        a: "Absolutely, subject to availability. Message us on WhatsApp with your order ID and the piece you'd prefer.",
      },
      {
        q: "How long do refunds take?",
        a: "Refunds are processed within 5–7 business days after the returned item reaches us and passes a quick quality check.",
      },
      {
        q: "Are bridal pieces returnable?",
        a: "Made-to-order and customised bridal pieces are final sale. Ready-to-ship bridal pieces follow the standard 7-day policy.",
      },
    ],
  },
  {
    id: "products",
    label: "Products & Care",
    items: [
      {
        q: "Are your sarees and dupattas handloom?",
        a: "Many are. Each product page lists the fabric, weave and origin — for example Banarasi from Varanasi, Kanjivaram from Kanchipuram and Chanderi from Madhya Pradesh.",
      },
      {
        q: "Does the saree come with a blouse?",
        a: "Most sarees include an unstitched blouse piece. The length is listed under Measurements on each product page. Lehengas include a blouse piece or stitched blouse as described.",
      },
      {
        q: "How should I care for silk and embroidered pieces?",
        a: "We recommend dry cleaning for silk, organza, velvet and heavily embroidered pieces. Store them folded in muslin, away from direct sunlight and moisture.",
      },
      {
        q: "Will the colour match the photos?",
        a: "We photograph in natural light and edit as little as possible, but screens vary. If you're matching a shade, message us and we'll share a live video of the piece.",
      },
    ],
  },
  {
    id: "payments",
    label: "Payments",
    items: [
      {
        q: "Which payment methods do you accept?",
        a: "Credit and debit cards, UPI, net banking, wallets and cash on delivery (up to ₹15,000 in selected PIN codes).",
      },
      {
        q: "How do I use a coupon?",
        a: "Enter the code in the coupon field on the cart or checkout page and press Apply. Try FESTIVE10 for 10% off.",
      },
      {
        q: "Is it safe to pay on your site?",
        a: "Payments are handled by regulated payment partners over encrypted connections. We never see or store your full card details.",
      },
    ],
  },
  {
    id: "wholesale",
    label: "Wholesale",
    items: [
      {
        q: "What is the minimum order for wholesale?",
        a: "Our wholesale minimum is 10 pieces across designs. Pricing improves at 25 and 50 pieces — see the Wholesale page for tiers.",
      },
      {
        q: "Can I get samples before bulk ordering?",
        a: "Yes. Send us a wholesale enquiry or message us on WhatsApp and we'll arrange a sample set at trade prices.",
      },
    ],
  },
];
