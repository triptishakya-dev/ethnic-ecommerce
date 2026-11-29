import type { Product } from "@/types/product";

function Table({ title, rows }: { title: string; rows: { label: string; value: string }[] }) {
  return (
    <div>
      <h3 className="mb-3 font-heading text-xl text-burgundy">{title}</h3>
      <table className="w-full border border-line bg-white text-sm">
        <tbody className="divide-y divide-line">
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row" className="w-2/5 bg-ivory/60 px-4 py-3 text-left font-medium text-ink">
                {r.label}
              </th>
              <td className="px-4 py-3 text-ink/85">{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ProductMeasurements({ product }: { product: Product }) {
  const noun = product.category === "sarees" ? "saree" : product.category === "lehengas" ? "lehenga set" : "dupatta";
  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-12">
      <Table title="Measurements" rows={product.measurements} />
      <Table title="Specifications" rows={[{ label: "SKU", value: product.sku }, ...product.specifications]} />
      <p className="text-xs leading-relaxed text-muted-ink md:col-span-2">
        Handcrafted {noun} measurements can vary by up to 1–2 cm. Colours may look slightly different on screen versus
        in person depending on your display settings.
      </p>
    </div>
  );
}
