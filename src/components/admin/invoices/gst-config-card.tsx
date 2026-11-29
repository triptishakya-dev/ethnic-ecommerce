import { Info } from "lucide-react";
import { AdminCard } from "@/components/admin/common/admin-card";
import { INVOICE_STORE } from "@/lib/admin/invoice";

/** Mirrors `gstFor` in the product seed: the demo assigns a rate by unit price. */
const RATES = [
  { label: "Unit price up to ₹2,500", rate: 5 },
  { label: "Unit price above ₹2,500", rate: 18 },
];

const HSN = [
  { code: "5407", label: "Sarees" },
  { code: "6204", label: "Lehengas" },
  { code: "6214", label: "Dupattas & others" },
];

/** Read-only preview of how invoices are configured. Placeholder values only — not tax advice. */
export function GstConfigCard() {
  return (
    <AdminCard title="GST configuration preview" description="How invoice taxes are calculated in this demo.">
      <div className="grid gap-6 lg:grid-cols-2">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
          <dt className="text-muted-foreground">Business name</dt>
          <dd className="font-medium">{INVOICE_STORE.name}</dd>
          <dt className="text-muted-foreground">GSTIN</dt>
          <dd className="break-all font-medium tabular-nums">
            {INVOICE_STORE.gstin} <span className="font-normal text-muted-foreground">(placeholder)</span>
          </dd>
          <dt className="text-muted-foreground">Registered state</dt>
          <dd className="font-medium">{INVOICE_STORE.state}</dd>
          <dt className="text-muted-foreground">Intra-state</dt>
          <dd>CGST + SGST (half the rate each)</dd>
          <dt className="text-muted-foreground">Inter-state</dt>
          <dd>IGST (full rate)</dd>
          <dt className="text-muted-foreground">Prices</dt>
          <dd>GST-inclusive; taxable value = price ÷ (1 + rate)</dd>
        </dl>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[20rem] text-sm">
            <caption className="sr-only">Demo GST rates and HSN codes</caption>
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-2 pr-3 font-semibold">Demo rate slab</th>
                <th className="py-2 text-right font-semibold">GST</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {RATES.map((r) => (
                <tr key={r.label}>
                  <td className="py-2 pr-3">{r.label}</td>
                  <td className="py-2 text-right tabular-nums">{r.rate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-muted-foreground">
            HSN codes shown on invoices:{" "}
            {HSN.map((h, i) => (
              <span key={h.code}>
                {i > 0 && " · "}
                <span className="font-medium tabular-nums text-foreground">{h.code}</span> {h.label}
              </span>
            ))}
          </p>
        </div>
      </div>
      <p className="mt-5 flex gap-2 rounded-lg bg-info/10 px-3 py-2.5 text-xs leading-relaxed text-info-fg">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        Preview only. These HSN codes, rates and the GSTIN are illustrative placeholders; this demo does not file returns or guarantee tax compliance. Product GST rates come from each product in the catalog.
      </p>
    </AdminCard>
  );
}
