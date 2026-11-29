import type { Category } from "@/types/category";
import { landscape, portrait } from "./images";

export const categories: Category[] = [
  {
    slug: "sarees",
    name: "Sarees",
    tagline: "Six yards of heritage",
    description:
      "From handwoven Banarasi and Kanjivaram silks to featherlight organza and everyday cottons — sarees for every occasion and every drape.",
    image: portrait("pinkOrangeSari", 900),
  },
  {
    slug: "lehengas",
    name: "Lehengas",
    tagline: "Made for the main event",
    description:
      "Bridal, festive and sangeet-ready lehengas, embroidered by hand with zardozi, resham and sequins and finished with matching dupattas.",
    image: portrait("pinkEmbroideredLehenga", 900),
  },
  {
    slug: "dupattas",
    name: "Dupattas",
    tagline: "The finishing touch",
    description:
      "Chikankari, Bandhani, Phulkari and Chanderi dupattas that turn a simple outfit into something special.",
    image: portrait("blueScarf", 900),
  },
  {
    slug: "new-arrivals",
    name: "New Arrivals",
    tagline: "Fresh off the loom",
    description:
      "The newest additions to our boutique — just landed this season across sarees, lehengas and dupattas.",
    image: portrait("greenSariSmile", 900),
  },
];

export const heroImage = landscape("brideRedVeil", 1800);

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
