"use client";

import { AlertTriangle, Banknote, CheckCircle2, CreditCard, ShoppingBag, Smartphone } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/common/empty-state";
import { FormField, fieldClass } from "@/components/common/form-field";
import { ImageWithFallback } from "@/components/common/image-with-fallback";
import { Button } from "@/components/ui/button";
import type { ResolvedCartLine } from "@/context/cart-context";
import { INDIAN_STATES } from "@/data/states";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/format-price";
import { isEmail, isPhone, isPin } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { CartSummary } from "./cart-summary";
import { CouponInput } from "./coupon-input";

const EXPRESS_FEE = 250;

const initial = { email: "", phone: "", fullName: "", address1: "", address2: "", city: "", state: "", pin: "" };
type Values = typeof initial;
type Errors = Partial<Record<keyof Values, string>>;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (!v.email.trim()) e.email = "Enter your email address.";
  else if (!isEmail(v.email)) e.email = "That doesn't look like a valid email address.";
  if (!v.phone.trim()) e.phone = "Enter your mobile number.";
  else if (!isPhone(v.phone)) e.phone = "Enter a valid 10-digit Indian mobile number.";
  if (v.fullName.trim().length < 2) e.fullName = "Enter your full name.";
  if (v.address1.trim().length < 5) e.address1 = "Enter your street address.";
  if (!v.city.trim()) e.city = "Enter your city.";
  if (!v.state) e.state = "Select your state.";
  if (!v.pin.trim()) e.pin = "Enter your PIN code.";
  else if (!isPin(v.pin)) e.pin = "Enter a valid 6-digit PIN code.";
  return e;
}

const ORDER = ["email", "phone", "fullName", "address1", "city", "state", "pin"] as const;

const payments = [
  { id: "card", label: "Credit / Debit card", note: "Visa, Mastercard, RuPay", Icon: CreditCard },
  { id: "upi", label: "UPI", note: "Google Pay, PhonePe, Paytm", Icon: Smartphone },
  { id: "cod", label: "Cash on delivery", note: "Pay when your order arrives", Icon: Banknote },
] as const;

interface PlacedOrder {
  id: string;
  lines: ResolvedCartLine[];
  total: number;
  values: Values;
  delivery: "standard" | "express";
  payment: string;
}

function SectionTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="mb-6 flex items-center gap-3 font-heading text-2xl text-ink">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-burgundy text-sm text-white">{n}</span>
      {children}
    </h2>
  );
}

export function CheckoutView() {
  const cart = useCart();
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [delivery, setDelivery] = useState<"standard" | "express">("standard");
  const [payment, setPayment] = useState<(typeof payments)[number]["id"]>("cod");
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);

  const set = (key: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const props = (key: keyof Values) => ({
    id: `co-${key}`,
    name: key,
    value: values[key],
    onChange: set(key),
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `co-${key}-error` : undefined,
    className: fieldClass,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const firstBad = ORDER.find((k) => found[k]);
    if (firstBad) {
      document.getElementById(`co-${firstBad}`)?.focus();
      return;
    }
    // Demo only: build a local confirmation. Nothing is sent anywhere.
    const extra = delivery === "express" ? EXPRESS_FEE : 0;
    const id = `DEMO-${Math.floor(100000 + Math.random() * 900000)}`;
    setPlaced({ id, lines: cart.lines, total: cart.total + extra, values, delivery, payment });
    cart.clear();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (placed) {
    return (
      <div className="mx-auto max-w-2xl" role="status">
        <div className="border border-line bg-white p-6 text-center sm:p-10">
          <CheckCircle2 className="mx-auto h-14 w-14 text-burgundy" strokeWidth={1.2} />
          <p className="mt-5 text-xs font-medium uppercase tracking-[0.28em] text-rose-dark">Demo confirmation</p>
          <h2 className="mt-2 font-heading text-3xl text-burgundy sm:text-4xl">Thank you, {placed.values.fullName.split(" ")[0]}!</h2>
          <p className="mt-3 text-[15px] text-ink/80">
            Demo order <strong className="font-semibold">{placed.id}</strong> — a preview of your order confirmation.
          </p>

          <div className="mt-6 flex items-start gap-3 border border-amber-300 bg-amber-50 p-4 text-left text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              This is a frontend demo. <strong>No order was placed, no payment was taken</strong> and nothing was sent to
              any server or email address.
            </p>
          </div>

          <ul className="mt-8 divide-y divide-line border-y border-line text-left">
            {placed.lines.map((l) => (
              <li key={l.product.id} className="flex items-center gap-4 py-4">
                <span className="relative h-16 w-12 shrink-0 overflow-hidden bg-ivory">
                  <ImageWithFallback src={l.product.images[0]} alt="" fill sizes="48px" className="object-cover object-top" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{l.product.name}</span>
                  <span className="text-xs text-muted-ink">Qty {l.quantity}</span>
                </span>
                <span className="text-sm font-medium">{formatPrice(l.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-6 grid gap-4 text-left text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-[0.18em] text-muted-ink">Ship to</dt>
              <dd className="mt-1 text-ink/85">
                {placed.values.fullName}
                <br />
                {placed.values.address1}
                {placed.values.address2 && <>, {placed.values.address2}</>}
                <br />
                {placed.values.city}, {placed.values.state} {placed.values.pin}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.18em] text-muted-ink">Delivery &amp; payment</dt>
              <dd className="mt-1 text-ink/85">
                {placed.delivery === "express" ? "Express (2–3 days)" : "Standard (5–7 days)"}
                <br />
                {payments.find((p) => p.id === placed.payment)?.label}
                <br />
                <span className="font-semibold text-ink">Total {formatPrice(placed.total)}</span>
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild variant="brand" size="cta">
              <Link href={`/track-order?id=${placed.id}`}>Track demo order</Link>
            </Button>
            <Button asChild variant="brand-outline" size="cta">
              <Link href="/">Continue shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!cart.hydrated) {
    return <div className="h-96 animate-pulse bg-ivory" aria-hidden />;
  }

  if (cart.lines.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Nothing to check out yet"
        description="Add a few pieces to your cart first, then come back here."
      >
        <Button asChild variant="brand" size="cta">
          <Link href="/category/all">Start shopping</Link>
        </Button>
      </EmptyState>
    );
  }

  const extra = delivery === "express" ? EXPRESS_FEE : 0;

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-14">
      <form id="checkout-form" onSubmit={submit} noValidate className="space-y-12">
        <div className="flex items-start gap-3 border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            <strong>Demo checkout.</strong> Fill in any details — nothing is saved, sent or charged.
          </p>
        </div>

        <section aria-labelledby="co-contact">
          <SectionTitle n={1}>
            <span id="co-contact">Contact</span>
          </SectionTitle>
          <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
            <FormField id="co-email" label="Email" error={errors.email} required>
              <input {...props("email")} type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" />
            </FormField>
            <FormField id="co-phone" label="Mobile number" error={errors.phone} required hint="10-digit number, no country code">
              <input {...props("phone")} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="98765 43210" />
            </FormField>
          </div>
        </section>

        <section aria-labelledby="co-ship">
          <SectionTitle n={2}>
            <span id="co-ship">Shipping address</span>
          </SectionTitle>
          <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
            <FormField id="co-fullName" label="Full name" error={errors.fullName} required className="sm:col-span-2">
              <input {...props("fullName")} autoComplete="name" />
            </FormField>
            <FormField id="co-address1" label="Address" error={errors.address1} required className="sm:col-span-2">
              <input {...props("address1")} autoComplete="address-line1" placeholder="House no., street, area" />
            </FormField>
            <FormField id="co-address2" label="Apartment, landmark (optional)" className="sm:col-span-2">
              <input {...props("address2")} autoComplete="address-line2" />
            </FormField>
            <FormField id="co-city" label="City" error={errors.city} required>
              <input {...props("city")} autoComplete="address-level2" />
            </FormField>
            <FormField id="co-state" label="State" error={errors.state} required>
              <select {...props("state")} autoComplete="address-level1">
                <option value="">Select state</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField id="co-pin" label="PIN code" error={errors.pin} required>
              <input {...props("pin")} inputMode="numeric" maxLength={6} autoComplete="postal-code" placeholder="6 digits" />
            </FormField>
          </div>
        </section>

        <section aria-labelledby="co-delivery">
          <SectionTitle n={3}>
            <span id="co-delivery">Delivery</span>
          </SectionTitle>
          <div role="radiogroup" aria-labelledby="co-delivery" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(
              [
                { id: "standard", title: "Standard", sub: "5–7 business days", price: cart.shipping === 0 ? "Free" : formatPrice(cart.shipping) },
                { id: "express", title: "Express", sub: "2–3 business days", price: formatPrice(EXPRESS_FEE) },
              ] as const
            ).map((o) => (
              <label
                key={o.id}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-4 border p-4 transition-colors",
                  delivery === o.id ? "border-burgundy bg-ivory" : "border-line bg-white hover:border-rose",
                )}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="delivery"
                    value={o.id}
                    checked={delivery === o.id}
                    onChange={() => setDelivery(o.id)}
                    className="h-4 w-4 accent-[#783b50]"
                  />
                  <span>
                    <span className="block text-sm font-medium text-ink">{o.title}</span>
                    <span className="block text-xs text-muted-ink">{o.sub}</span>
                  </span>
                </span>
                <span className="text-sm font-medium text-ink">{o.price}</span>
              </label>
            ))}
          </div>
        </section>

        <section aria-labelledby="co-pay">
          <SectionTitle n={4}>
            <span id="co-pay">Payment</span>
          </SectionTitle>
          <div role="radiogroup" aria-labelledby="co-pay" className="space-y-3">
            {payments.map(({ id, label, note, Icon }) => (
              <label
                key={id}
                className={cn(
                  "flex cursor-pointer items-center gap-4 border p-4 transition-colors",
                  payment === id ? "border-burgundy bg-ivory" : "border-line bg-white hover:border-rose",
                )}
              >
                <input
                  type="radio"
                  name="payment"
                  value={id}
                  checked={payment === id}
                  onChange={() => setPayment(id)}
                  className="h-4 w-4 accent-[#783b50]"
                />
                <Icon className="h-5 w-5 text-rose" strokeWidth={1.5} />
                <span>
                  <span className="block text-sm font-medium text-ink">{label}</span>
                  <span className="block text-xs text-muted-ink">{note}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-ink">
            Demo only: no card, UPI or banking details are collected, and no payment gateway is connected.
          </p>
        </section>
      </form>

      <aside aria-label="Order summary" className="space-y-6 border border-line bg-white p-6 sm:p-8 lg:sticky lg:top-28">
        <h2 className="font-heading text-2xl text-ink">Order summary</h2>
        <ul className="divide-y divide-line">
          {cart.lines.map((l) => (
            <li key={l.product.id} className="flex items-center gap-4 py-3">
              <span className="relative h-[4.5rem] w-14 shrink-0 bg-ivory">
                <span className="absolute inset-0 overflow-hidden">
                  <ImageWithFallback src={l.product.images[0]} alt="" fill sizes="56px" className="object-cover object-top" />
                </span>
                <span className="absolute -right-2 -top-2 z-10 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] text-white">
                  {l.quantity}
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">{l.product.name}</span>
                <span className="text-xs text-muted-ink">{l.product.colour}</span>
              </span>
              <span className="text-sm font-medium tabular-nums">{formatPrice(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <CouponInput />
        <CartSummary
          extraShipping={extra}
          showFreeShippingBar={false}
          cta={
            <Button type="submit" form="checkout-form" variant="brand" size="cta" className="w-full">
              Place demo order
            </Button>
          }
        />
        <Link href="/cart" className="block text-center text-xs text-muted-ink underline underline-offset-4 hover:text-burgundy">
          ← Edit cart
        </Link>
      </aside>
    </div>
  );
}
