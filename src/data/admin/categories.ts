import { portrait } from "@/data/images";
import { createDemoCollection } from "@/lib/admin/demo-storage";
import type { AdminCategoryRecord } from "@/types/admin/catalog";

/** 4 top-level categories and 9 subcategories. Product counts are derived from the product list. */
export const categorySeed: AdminCategoryRecord[] = [
  {
    id: "cat-sarees",
    name: "Sarees",
    slug: "sarees",
    description: "Handwoven silks, featherlight organza and everyday cottons.",
    image: portrait("pinkOrangeSari", 600),
    active: true,
    parentId: null,
    kind: "regular",
  },
  {
    id: "cat-lehengas",
    name: "Lehengas",
    slug: "lehengas",
    description: "Bridal, wedding and festive lehengas with matching dupattas.",
    image: portrait("pinkEmbroideredLehenga", 600),
    active: true,
    parentId: null,
    kind: "regular",
  },
  {
    id: "cat-dupattas",
    name: "Dupattas",
    slug: "dupattas",
    description: "Chikankari, bandhani, phulkari and chanderi dupattas.",
    image: portrait("blueScarf", 600),
    active: true,
    parentId: null,
    kind: "regular",
  },
  {
    id: "cat-new-arrivals",
    name: "New Arrivals",
    slug: "new-arrivals",
    description: "Automatically lists products flagged as new arrivals.",
    image: portrait("greenSariSmile", 600),
    active: true,
    parentId: null,
    kind: "smart",
  },
  { id: "sub-silk", name: "Silk Sarees", slug: "silk-sarees", description: "Kanjivaram, Paithani and art silk.", image: null, active: true, parentId: "cat-sarees", kind: "regular" },
  { id: "sub-banarasi", name: "Banarasi Sarees", slug: "banarasi-sarees", description: "Zari brocades from Varanasi.", image: null, active: true, parentId: "cat-sarees", kind: "regular" },
  { id: "sub-cotton", name: "Cotton Sarees", slug: "cotton-sarees", description: "Chanderi, Kota Doria and cotton blends.", image: null, active: true, parentId: "cat-sarees", kind: "regular" },
  { id: "sub-designer", name: "Designer Sarees", slug: "designer-sarees", description: "Organza, georgette and contemporary drapes.", image: null, active: true, parentId: "cat-sarees", kind: "regular" },
  { id: "sub-bridal", name: "Bridal Lehengas", slug: "bridal-lehengas", description: "Heavily embroidered bridal sets.", image: null, active: true, parentId: "cat-lehengas", kind: "regular" },
  { id: "sub-wedding", name: "Wedding Lehengas", slug: "wedding-lehengas", description: "For guests and the wedding party.", image: null, active: true, parentId: "cat-lehengas", kind: "regular" },
  { id: "sub-festive", name: "Festive Lehengas", slug: "festive-lehengas", description: "Haldi, mehendi, sangeet and Diwali.", image: null, active: true, parentId: "cat-lehengas", kind: "regular" },
  { id: "sub-embroidered", name: "Embroidered Dupattas", slug: "embroidered-dupattas", description: "Chikankari and zari embroidery.", image: null, active: true, parentId: "cat-dupattas", kind: "regular" },
  { id: "sub-traditional", name: "Traditional Dupattas", slug: "traditional-dupattas", description: "Bandhani, phulkari and chanderi.", image: null, active: true, parentId: "cat-dupattas", kind: "regular" },
];

export const categoriesDemo = createDemoCollection<AdminCategoryRecord>("categories", categorySeed);
