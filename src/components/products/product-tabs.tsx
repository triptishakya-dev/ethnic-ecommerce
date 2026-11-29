"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/constants";
import { formatPrice } from "@/lib/format-price";
import type { Product } from "@/types/product";
import { ProductMeasurements } from "./product-measurements";

const triggerClass =
  "h-auto flex-none rounded-none border-0 border-b-2 border-transparent bg-transparent px-1 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-ink shadow-none data-[state=active]:border-burgundy data-[state=active]:bg-transparent data-[state=active]:text-burgundy data-[state=active]:shadow-none sm:text-[13px]";

export function ProductTabs({ product }: { product: Product }) {
  return (
    <Tabs defaultValue="description" className="w-full">
      <TabsList className="h-auto w-full justify-start gap-6 overflow-x-auto rounded-none border-b border-line bg-transparent p-0 scrollbar-none sm:gap-10">
        <TabsTrigger value="description" className={triggerClass}>Description</TabsTrigger>
        <TabsTrigger value="measurements" className={triggerClass}>Measurements &amp; Specs</TabsTrigger>
        <TabsTrigger value="shipping" className={triggerClass}>Shipping</TabsTrigger>
        <TabsTrigger value="returns" className={triggerClass}>Returns</TabsTrigger>
      </TabsList>

      <TabsContent value="description" className="max-w-3xl pt-8 text-[15px] leading-relaxed text-ink/85">
        <p>{product.description}</p>
        <ul className="mt-5 list-disc space-y-1.5 pl-5 marker:text-rose">
          <li>Fabric: {product.fabric}</li>
          <li>Colour: {product.colour}</li>
          <li>Ideal for: {product.occasions.join(", ")}</li>
          {product.specifications.slice(2).map((s) => (
            <li key={s.label}>
              {s.label}: {s.value}
            </li>
          ))}
        </ul>
      </TabsContent>

      <TabsContent value="measurements" className="pt-8">
        <ProductMeasurements product={product} />
      </TabsContent>

      <TabsContent value="shipping" className="max-w-3xl space-y-4 pt-8 text-[15px] leading-relaxed text-ink/85">
        <p>
          We ship across India. Orders above {formatPrice(FREE_SHIPPING_THRESHOLD)} ship free; otherwise a flat{" "}
          {formatPrice(SHIPPING_FEE)} applies.
        </p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-rose">
          <li>Ready-to-ship pieces dispatch within 1–2 business days.</li>
          <li>Metro cities: 3–5 business days. Rest of India: 5–8 business days.</li>
          <li>A tracking link is shared once your order leaves our studio.</li>
          <li>Cash on delivery is available on orders up to ₹15,000.</li>
        </ul>
        <p className="text-xs text-muted-ink">Demo content — shipping is not connected to a real provider.</p>
      </TabsContent>

      <TabsContent value="returns" className="max-w-3xl space-y-4 pt-8 text-[15px] leading-relaxed text-ink/85">
        <p>Not completely in love? Return unworn items within 7 days of delivery for a refund or exchange.</p>
        <ul className="list-disc space-y-1.5 pl-5 marker:text-rose">
          <li>Items must be unworn, unwashed and carry original tags and packaging.</li>
          <li>Blouses that have been altered or stitched cannot be returned.</li>
          <li>Bridal and made-to-order pieces are final sale.</li>
          <li>Refunds are processed within 5–7 business days of the item reaching us.</li>
        </ul>
        <p className="text-xs text-muted-ink">Demo content — see the Return Policy page for the full wording.</p>
      </TabsContent>
    </Tabs>
  );
}
