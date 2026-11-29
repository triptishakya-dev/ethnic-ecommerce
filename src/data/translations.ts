export type Language = "en" | "hi";

export const LANGUAGES: { code: Language; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
];

/** Local translation dictionaries — no network involved. */
const en = {
  "nav.home": "Home",
  "nav.sarees": "Sarees",
  "nav.lehengas": "Lehengas",
  "nav.dupattas": "Dupattas",
  "nav.newArrivals": "New Arrivals",
  "nav.collections": "Collections",
  "nav.wholesale": "Wholesale",
  "nav.search": "Search",
  "nav.account": "Account",
  "nav.wishlist": "Wishlist",
  "nav.cart": "Cart",
  "nav.menu": "Menu",
  "hero.eyebrow": "The Festive Edit 2026",
  "hero.title": "Timeless drapes, modern grace",
  "hero.body":
    "Handpicked sarees and lehengas from India's finest weaving traditions — made for the moments you'll remember.",
  "hero.shopSarees": "Shop Sarees",
  "hero.shopLehengas": "Shop Lehengas",
  "section.shopByCategory": "Shop by Category",
  "section.newArrivals": "New Arrivals",
  "section.shopByOccasion": "Shop by Occasion",
  "section.bestSellers": "Best Sellers",
  "section.collections": "Featured Collections",
  "section.whyUs": "Why Shop With Us",
  "section.shopByPrice": "Shop by Price",
  "section.testimonials": "Words from Our Customers",
  "common.viewAll": "View All",
  "common.addToCart": "Add to Cart",
  "common.buyNow": "Buy Now",
  "common.shopNow": "Shop Now",
  "common.subscribe": "Subscribe",
  "common.search.placeholder": "Search sarees, lehengas, dupattas…",
  "newsletter.title": "Join the inner circle",
  "newsletter.body": "First access to new arrivals, festive offers and styling notes.",
  "footer.copyright": "All rights reserved.",
} as const;

export type TranslationKey = keyof typeof en;

const hi: Record<TranslationKey, string> = {
  "nav.home": "होम",
  "nav.sarees": "साड़ियाँ",
  "nav.lehengas": "लहंगे",
  "nav.dupattas": "दुपट्टे",
  "nav.newArrivals": "नए आगमन",
  "nav.collections": "कलेक्शन",
  "nav.wholesale": "थोक",
  "nav.search": "खोजें",
  "nav.account": "खाता",
  "nav.wishlist": "विशलिस्ट",
  "nav.cart": "कार्ट",
  "nav.menu": "मेन्यू",
  "hero.eyebrow": "फेस्टिव एडिट 2026",
  "hero.title": "सदाबहार परिधान, आधुनिक अदा",
  "hero.body":
    "भारत की बेहतरीन बुनाई परंपराओं से चुनी हुई साड़ियाँ और लहंगे — उन पलों के लिए जो हमेशा याद रहेंगे।",
  "hero.shopSarees": "साड़ियाँ खरीदें",
  "hero.shopLehengas": "लहंगे खरीदें",
  "section.shopByCategory": "श्रेणी के अनुसार खरीदें",
  "section.newArrivals": "नए आगमन",
  "section.shopByOccasion": "अवसर के अनुसार खरीदें",
  "section.bestSellers": "सर्वाधिक बिकने वाले",
  "section.collections": "विशेष कलेक्शन",
  "section.whyUs": "हमसे क्यों खरीदें",
  "section.shopByPrice": "कीमत के अनुसार खरीदें",
  "section.testimonials": "हमारे ग्राहकों की राय",
  "common.viewAll": "सभी देखें",
  "common.addToCart": "कार्ट में जोड़ें",
  "common.buyNow": "अभी खरीदें",
  "common.shopNow": "अभी खरीदें",
  "common.subscribe": "सब्सक्राइब करें",
  "common.search.placeholder": "साड़ी, लहंगा, दुपट्टा खोजें…",
  "newsletter.title": "हमारे परिवार से जुड़ें",
  "newsletter.body": "नए आगमन, फेस्टिव ऑफ़र और स्टाइलिंग टिप्स सबसे पहले पाएँ।",
  "footer.copyright": "सर्वाधिकार सुरक्षित।",
};

export const dictionaries: Record<Language, Record<TranslationKey, string>> = { en, hi };
