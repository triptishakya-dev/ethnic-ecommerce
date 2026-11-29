import { INVOICE_STORE } from "@/lib/admin/invoice";
import { formatCurrencyExact } from "@/lib/admin/format-currency";
import { formatDate } from "@/lib/admin/format-date";
import { rupeesInWords } from "@/lib/admin/number-words";
import type { AdminOrder } from "@/types/admin/order";
import type { Invoice } from "@/types/admin/sales";

/**
 * Printable GST invoice sheet. Everything here is demo data and a display-only calculation — it is not
 * a legal tax document or an accounting record.
 */
export function InvoicePreview({ invoice, order }: { invoice: Invoice; order?: AdminOrder }) {
  const addr = order?.shippingAddress;
  const money = formatCurrencyExact;

  return (
    <article className="print-area mx-auto w-full max-w-[52rem] bg-white p-5 text-[13px] leading-relaxed text-neutral-900 sm:p-9" aria-label={`Invoice ${invoice.number}`}>
      <header className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-brand-burgundy pb-5">
        <div>
          <p className="font-heading text-xl uppercase tracking-[0.2em] text-brand-burgundy">{INVOICE_STORE.name}</p>
          <p className="mt-2 max-w-xs text-xs text-neutral-600">{INVOICE_STORE.address}</p>
          <p className="mt-1 text-xs text-neutral-600">
            GSTIN: <span className="font-medium text-neutral-900">{INVOICE_STORE.gstin}</span> <span className="text-neutral-500">(placeholder)</span>
          </p>
          <p className="text-xs text-neutral-600">
            {INVOICE_STORE.email} · {INVOICE_STORE.phone}
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold tracking-wide text-brand-burgundy">TAX INVOICE</p>
          <dl className="mt-3 space-y-0.5 text-xs">
            <div className="flex justify-end gap-2">
              <dt className="text-neutral-500">Invoice no.</dt>
              <dd className="font-semibold tabular-nums">{invoice.number}</dd>
            </div>
            <div className="flex justify-end gap-2">
              <dt className="text-neutral-500">Date</dt>
              <dd className="tabular-nums">{formatDate(invoice.date)}</dd>
            </div>
            <div className="flex justify-end gap-2">
              <dt className="text-neutral-500">Order no.</dt>
              <dd className="tabular-nums">{invoice.orderId}</dd>
            </div>
            {order && (
              <div className="flex justify-end gap-2">
                <dt className="text-neutral-500">Payment</dt>
                <dd>{order.paymentMethod}</dd>
              </div>
            )}
          </dl>
        </div>
      </header>

      <section className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Billed to</h3>
          <p className="font-medium">{invoice.customerName}</p>
          {addr && (
            <p className="text-neutral-700">
              {addr.name !== invoice.customerName && <>{addr.name}<br /></>}
              {addr.line1}
              {addr.line2 && <>, {addr.line2}</>}
              <br />
              {addr.city}, {addr.state} {addr.pin}
              <br />
              {addr.phone}
            </p>
          )}
        </div>
        <div>
          <h3 className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Shipped to</h3>
          {addr ? (
            <p className="text-neutral-700">
              {addr.name}
              <br />
              {addr.line1}
              {addr.line2 && <>, {addr.line2}</>}
              <br />
              {addr.city}, {addr.state} {addr.pin}
            </p>
          ) : (
            <p className="text-neutral-500">Same as billing address</p>
          )}
          <p className="mt-1 text-xs text-neutral-500">
            Place of supply: {addr?.state ?? "—"} · {invoice.interState ? "Inter-state (IGST)" : "Intra-state (CGST + SGST)"}
          </p>
        </div>
      </section>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-xs">
          <thead>
            <tr className="bg-neutral-100 text-left text-[11px] uppercase tracking-wide text-neutral-600">
              <th className="px-2 py-2 font-semibold">#</th>
              <th className="px-2 py-2 font-semibold">Item</th>
              <th className="px-2 py-2 font-semibold">HSN</th>
              <th className="px-2 py-2 text-right font-semibold">Qty</th>
              <th className="px-2 py-2 text-right font-semibold">Unit price</th>
              <th className="px-2 py-2 text-right font-semibold">Discount</th>
              <th className="px-2 py-2 text-right font-semibold">Taxable value</th>
              <th className="px-2 py-2 text-right font-semibold">GST</th>
              <th className="px-2 py-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {invoice.lines.map((l, i) => (
              <tr key={l.sku} className="align-top">
                <td className="px-2 py-2.5 tabular-nums text-neutral-500">{i + 1}</td>
                <td className="px-2 py-2.5">
                  <span className="font-medium">{l.name}</span>
                  <span className="block text-neutral-500">{l.sku}</span>
                </td>
                <td className="px-2 py-2.5 tabular-nums">{l.hsn}</td>
                <td className="px-2 py-2.5 text-right tabular-nums">{l.quantity}</td>
                <td className="px-2 py-2.5 text-right tabular-nums">{money(l.unitPrice)}</td>
                <td className="px-2 py-2.5 text-right tabular-nums">{l.discount ? `− ${money(l.discount)}` : "—"}</td>
                <td className="px-2 py-2.5 text-right tabular-nums">{money(l.taxableValue)}</td>
                <td className="px-2 py-2.5 text-right tabular-nums">
                  {l.gstRate}% <span className="block text-neutral-500">{money(l.gstAmount)}</span>
                </td>
                <td className="px-2 py-2.5 text-right font-medium tabular-nums">{money(l.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="mt-6 grid gap-6 sm:grid-cols-[1fr_17rem]">
        <div>
          <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">GST summary</h3>
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-neutral-300 text-left text-neutral-500">
                <th className="py-1.5 font-medium">Tax</th>
                <th className="py-1.5 text-right font-medium">Taxable value</th>
                <th className="py-1.5 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {invoice.tax.map((t) => (
                <tr key={t.label}>
                  <td className="py-1.5">{t.label}</td>
                  <td className="py-1.5 text-right tabular-nums">{money(t.taxable)}</td>
                  <td className="py-1.5 text-right tabular-nums">{money(t.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-xs text-neutral-600">
            <span className="font-semibold text-neutral-800">Amount in words:</span> {rupeesInWords(invoice.total)}
          </p>
        </div>

        <dl className="space-y-1.5 text-xs">
          <div className="flex justify-between">
            <dt className="text-neutral-600">Items total (incl. GST)</dt>
            <dd className="tabular-nums">{money(invoice.subtotal)}</dd>
          </div>
          {invoice.discount > 0 && (
            <div className="flex justify-between">
              <dt className="text-neutral-600">Discount{order?.couponCode ? ` (${order.couponCode})` : ""}</dt>
              <dd className="tabular-nums">− {money(invoice.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-neutral-600">Shipping</dt>
            <dd className="tabular-nums">{invoice.shipping ? money(invoice.shipping) : "Free"}</dd>
          </div>
          <div className="flex justify-between border-t border-neutral-200 pt-1.5">
            <dt className="text-neutral-600">Taxable value</dt>
            <dd className="tabular-nums">{money(invoice.taxable)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-600">Total GST (included)</dt>
            <dd className="tabular-nums">{money(invoice.gst)}</dd>
          </div>
          <div className="flex justify-between border-t-2 border-brand-burgundy pt-2 text-sm font-semibold text-brand-burgundy">
            <dt>Grand total</dt>
            <dd className="tabular-nums">{money(invoice.total)}</dd>
          </div>
        </dl>
      </section>

      <footer className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-neutral-200 pt-4 text-[11px] text-neutral-500">
        <p className="max-w-md">
          Demo invoice generated by a frontend preview. It is not a tax document, and the GSTIN and tax figures are placeholders — no accounting record is created.
        </p>
        <p className="text-right">
          For {INVOICE_STORE.name}
          <span className="mt-6 block border-t border-neutral-400 pt-1">Authorised signatory</span>
        </p>
      </footer>
    </article>
  );
}
