import { BenefitsSection } from "./benefits-section";
import { BestSellersSection } from "./best-sellers-section";
import { CategorySection } from "./category-section";
import { FeaturedCollection } from "./featured-collection";
import { HeroSection } from "./hero-section";
import { InstagramSection } from "./instagram-section";
import { NewArrivalsSection } from "./new-arrivals-section";
import { NewsletterSection } from "./newsletter-section";
import { OccasionSection } from "./occasion-section";
import { PriceCategorySection } from "./price-category-section";
import { PromotionalBanner } from "./promotional-banner";
import { TestimonialsSection } from "./testimonials-section";
import { WholesaleSection } from "./wholesale-section";

/** Homepage sections in order. Sections 1–2 (announcement bar, navbar) and 16 (footer) live in the root layout. */
export function HomePage() {
  return (
    <>
      <HeroSection /> {/* 3 */}
      <CategorySection /> {/* 4 */}
      <NewArrivalsSection /> {/* 5 */}
      <OccasionSection /> {/* 6 */}
      <BestSellersSection /> {/* 7 */}
      <PromotionalBanner /> {/* 8 */}
      <WholesaleSection /> {/* 9 */}
      <FeaturedCollection /> {/* 10 */}
      <BenefitsSection /> {/* 11 */}
      <PriceCategorySection /> {/* 12 */}
      <InstagramSection /> {/* 13 */}
      <TestimonialsSection /> {/* 14 */}
      <NewsletterSection /> {/* 15 */}
    </>
  );
}
