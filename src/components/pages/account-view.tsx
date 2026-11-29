"use client";

import { AlertTriangle, Heart, LogOut, MapPin, Package, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FormField, fieldClass } from "@/components/common/form-field";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCart } from "@/hooks/use-cart";
import { useHydrated } from "@/hooks/use-hydrated";
import { useWishlist } from "@/hooks/use-wishlist";
import { formatPrice } from "@/lib/format-price";
import { isEmail, isPhone } from "@/lib/validation";

interface DemoUser {
  name: string;
  email: string;
  phone: string;
}

/* ------------------------------- signed out ------------------------------- */

function DemoNotice() {
  return (
    <div className="flex items-start gap-3 border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
      <p>
        <strong>Demo sign-in.</strong> There is no real authentication. Don&apos;t enter a real password — nothing is
        checked, saved or sent.
      </p>
    </div>
  );
}

function AuthForms({ onSignedIn }: { onSignedIn: (u: DemoUser) => void }) {
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [v, setV] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Partial<Record<"name" | "email" | "password", string>>>({});

  const change = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setV((x) => ({ ...x, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const props = (k: keyof typeof v) => ({
    id: `ac-${k}`,
    name: k,
    value: v[k],
    onChange: change(k),
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `ac-${k}-error` : undefined,
    className: fieldClass,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found: typeof errors = {};
    if (mode === "register" && v.name.trim().length < 2) found.name = "Enter your name.";
    if (!v.email.trim()) found.email = "Enter your email address.";
    else if (!isEmail(v.email)) found.email = "That doesn't look like a valid email address.";
    if (v.password.length < 6) found.password = "Use at least 6 characters.";
    setErrors(found);
    const first = (["name", "email", "password"] as const).find((k) => found[k]);
    if (first) return void document.getElementById(`ac-${first}`)?.focus();
    const email = v.email.trim();
    const name = v.name.trim() || email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    onSignedIn({ name, email, phone: "" });
  };

  return (
    <div className="mx-auto max-w-md">
      <Tabs
        value={mode}
        onValueChange={(m) => {
          setMode(m as "signin" | "register");
          setErrors({});
        }}
      >
        <TabsList className="grid h-12 w-full grid-cols-2 rounded-none bg-ivory p-1">
          <TabsTrigger value="signin" className="h-10 rounded-none text-xs uppercase tracking-[0.16em] data-[state=active]:bg-white data-[state=active]:text-burgundy">
            Sign in
          </TabsTrigger>
          <TabsTrigger value="register" className="h-10 rounded-none text-xs uppercase tracking-[0.16em] data-[state=active]:bg-white data-[state=active]:text-burgundy">
            Create account
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <form onSubmit={submit} noValidate className="mt-6 border border-line bg-white p-6 sm:p-8">
        <h2 className="font-heading text-2xl text-burgundy">{mode === "signin" ? "Welcome back" : "Join Demo"}</h2>
        <div className="mt-6 grid grid-cols-1">
          {mode === "register" && (
            <FormField id="ac-name" label="Full name" error={errors.name} required>
              <input {...props("name")} autoComplete="name" />
            </FormField>
          )}
          <FormField id="ac-email" label="Email" error={errors.email} required>
            <input {...props("email")} type="email" inputMode="email" autoComplete="email" />
          </FormField>
          <FormField id="ac-password" label="Password" error={errors.password} required>
            <input {...props("password")} type="password" autoComplete="off" />
          </FormField>
        </div>
        <Button type="submit" variant="brand" size="cta" className="mt-2 w-full">
          {mode === "signin" ? "Sign in (demo)" : "Create demo account"}
        </Button>
      </form>
      <div className="mt-6">
        <DemoNotice />
      </div>
    </div>
  );
}

/* -------------------------------- signed in -------------------------------- */

const demoOrders = [
  { id: "DEMO-100004", date: "12 Oct 2026", total: 9499, status: "Delivered", items: "Emerald Kanjivaram Silk Saree" },
  { id: "DEMO-100002", date: "21 Nov 2026", total: 3899, status: "Shipped", items: "Pastel Dreams Organza Saree" },
];

function ProfileForm({ user, onSave }: { user: DemoUser; onSave: (u: DemoUser) => void }) {
  const [v, setV] = useState(user);
  const [errors, setErrors] = useState<Partial<Record<keyof DemoUser, string>>>({});
  const [saved, setSaved] = useState(false);

  const change = (k: keyof DemoUser) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setV((x) => ({ ...x, [k]: e.target.value }));
    setSaved(false);
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const props = (k: keyof DemoUser) => ({
    id: `pf-${k}`,
    value: v[k],
    onChange: change(k),
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `pf-${k}-error` : undefined,
    className: fieldClass,
  });

  return (
    <form
      noValidate
      className="max-w-xl"
      onSubmit={(e) => {
        e.preventDefault();
        const found: typeof errors = {};
        if (v.name.trim().length < 2) found.name = "Enter your name.";
        if (!isEmail(v.email)) found.email = "Enter a valid email address.";
        if (v.phone.trim() && !isPhone(v.phone)) found.phone = "Enter a valid 10-digit mobile number.";
        setErrors(found);
        if (Object.keys(found).length === 0) {
          onSave({ ...v, name: v.name.trim(), email: v.email.trim() });
          setSaved(true);
        }
      }}
    >
      <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
        <FormField id="pf-name" label="Full name" error={errors.name} required className="sm:col-span-2">
          <input {...props("name")} autoComplete="name" />
        </FormField>
        <FormField id="pf-email" label="Email" error={errors.email} required>
          <input {...props("email")} type="email" autoComplete="email" />
        </FormField>
        <FormField id="pf-phone" label="Mobile" error={errors.phone}>
          <input {...props("phone")} type="tel" inputMode="tel" autoComplete="tel-national" />
        </FormField>
      </div>
      <div className="mt-2 flex items-center gap-4">
        <Button type="submit" variant="brand" size="cta">
          Save changes
        </Button>
        <p role="status" className="text-sm text-emerald-800">
          {saved && "Saved in this demo session only."}
        </p>
      </div>
    </form>
  );
}

function Dashboard({ user, onUser, onSignOut }: { user: DemoUser; onUser: (u: DemoUser) => void; onSignOut: () => void }) {
  const cart = useCart();
  const wishlist = useWishlist();
  const hydrated = useHydrated();

  const stats = [
    { Icon: Package, label: "Orders", value: demoOrders.length, href: undefined },
    { Icon: Heart, label: "Wishlist", value: hydrated ? wishlist.count : 0, href: "/wishlist" },
    { Icon: ShoppingBag, label: "In cart", value: hydrated ? cart.itemCount : 0, href: "/cart" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-rose-dark">Demo account</p>
          <h2 className="mt-1 font-heading text-3xl text-burgundy">Hello, {user.name.split(" ")[0]}</h2>
          <p className="text-sm text-muted-ink">{user.email}</p>
        </div>
        <Button type="button" variant="brand-outline" size="cta" className="h-11" onClick={onSignOut}>
          <LogOut className="h-4 w-4" /> Sign out
        </Button>
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map(({ Icon, label, value, href }) => {
          const body = (
            <>
              <Icon className="h-5 w-5 text-rose" strokeWidth={1.5} />
              <p className="mt-3 font-heading text-3xl text-burgundy">{value}</p>
              <p className="text-xs uppercase tracking-[0.2em] text-muted-ink">{label}</p>
            </>
          );
          return (
            <li key={label}>
              {href ? (
                <Link href={href} className="block border border-line bg-white p-5 transition-colors hover:border-burgundy">
                  {body}
                </Link>
              ) : (
                <div className="border border-line bg-white p-5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      <Tabs defaultValue="orders" className="mt-10">
        <TabsList className="h-auto w-full justify-start gap-6 overflow-x-auto rounded-none border-b border-line bg-transparent p-0 scrollbar-none">
          {["orders", "addresses", "profile"].map((t) => (
            <TabsTrigger
              key={t}
              value={t}
              className="h-auto flex-none rounded-none border-0 border-b-2 border-transparent bg-transparent px-1 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-ink shadow-none data-[state=active]:border-burgundy data-[state=active]:bg-transparent data-[state=active]:text-burgundy data-[state=active]:shadow-none"
            >
              {t}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="orders" className="pt-6">
          <ul className="divide-y divide-line border border-line bg-white">
            {demoOrders.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="min-w-0">
                  <p className="font-medium text-ink">{o.id}</p>
                  <p className="truncate text-sm text-muted-ink">{o.items}</p>
                  <p className="text-xs text-muted-ink">{o.date}</p>
                </div>
                <div className="flex items-center gap-5">
                  <span className="rounded-full bg-sage px-3 py-1 text-xs font-medium text-ink">{o.status}</span>
                  <span className="text-sm font-semibold tabular-nums">{formatPrice(o.total)}</span>
                  <Link href={`/track-order?id=${o.id}`} className="text-sm font-medium text-burgundy underline underline-offset-4">
                    Track
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-ink">Demo orders — not real purchases.</p>
        </TabsContent>

        <TabsContent value="addresses" className="pt-6">
          <div className="max-w-md border border-line bg-white p-6">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-muted-ink">
              <MapPin className="h-4 w-4 text-rose" /> Default address
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-ink/85">
              {user.name}
              <br />
              12 Rose Lane, Sector 4
              <br />
              Jaipur, Rajasthan 302001
            </p>
            <p className="mt-4 text-xs text-muted-ink">Sample address for the demo.</p>
          </div>
        </TabsContent>

        <TabsContent value="profile" className="pt-6">
          <ProfileForm user={user} onSave={onUser} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export function AccountView() {
  const [user, setUser] = useState<DemoUser | null>(null);
  if (!user) return <AuthForms onSignedIn={setUser} />;
  return <Dashboard user={user} onUser={setUser} onSignOut={() => setUser(null)} />;
}
