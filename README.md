# Demo — Indian Ethnic Wear Storefront (frontend demo)

A premium, fully responsive ecommerce **frontend** for an Indian ethnic wear boutique: sarees, lehengas and
dupattas. It is a UI/UX build — **no backend, API, database, payment gateway or authentication.** Everything runs on
static demo data and browser state, and anything that would need a server shows a clearly labelled demo state.

> "Demo" is the placeholder brand name. Phone, email, address, social links and the WhatsApp number are placeholders too.

## Stack

- **Next.js 16** (App Router, Turbopack, Cache Components) · **React 19** · **TypeScript**
- **Tailwind CSS 4** with design tokens in `src/app/globals.css`
- **shadcn/ui** (Radix) primitives in `src/components/ui`
- **Framer Motion** for entrance and scroll animation (reduced-motion aware) · **Lucide** icons
- React Context + `localStorage` for cart, wishlist and language

> This project uses a version of Next.js with breaking changes. Check `node_modules/next/dist/docs/` before changing
> routing, caching or rendering code (see `AGENTS.md`).

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (prerenders every route)
npm run start      # serve the production build
npm run lint
```

## What's inside

| Area | Routes |
|---|---|
| Home (16 sections) | `/` |
| Browse | `/category/[slug]` (sarees, lehengas, dupattas, new-arrivals, all), `/collections/[slug]`, `/search?q=` |
| Product | `/products/[slug]` — gallery with zoom, measurements, PIN check, reviews, related items |
| Shopping | `/wishlist`, `/cart`, `/checkout` (demo confirmation only) |
| Account & orders | `/account` (demo sign-in), `/track-order`, `/wholesale` |
| Information | `/about`, `/contact`, `/faq`, `/shipping-policy`, `/return-policy`, `/privacy-policy`, `/terms` |

Highlights: sticky navbar with mega menus, mobile drawer and bottom nav, URL-driven filters and sorting (category,
price, fabric, colour, occasion, availability, discount), cart with coupon validation, free-shipping progress,
English/Hindi language switching from local dictionaries, back-to-top, floating WhatsApp button.

### Demo things to try

- Coupons: `FESTIVE10` (10% off), `WELCOME500` (₹500 off ₹3,999+), `BRIDAL15` (15% off ₹20,000+)
- Track a demo order: `DEMO-123456` (the status is derived from the last digit)
- Product pages with a sold-out state (Crimson Zari Silk Dupatta) and low-stock state (Royal Crimson Bridal Lehenga)

## Project structure

```
src/
├── app/            # routes (App Router), globals.css (design tokens)
├── components/
│   ├── layout/     # announcement bar, navbar, mega menu, drawer, search, footer, bottom nav, WhatsApp
│   ├── home/       # one file per homepage section + home-page.tsx
│   ├── products/   # card, grid, gallery, filters, sort, details, tabs, reviews, recommendations
│   ├── cart/       # cart, wishlist and checkout views, coupon input, summary
│   ├── pages/      # policy layout, forms and views for the info pages
│   ├── common/     # container, section heading, breadcrumbs, form field, image-with-fallback, ...
│   └── ui/         # shadcn/ui primitives
├── context/        # cart, wishlist, language providers
├── data/           # products, categories, collections, offers, navigation, translations, policies, faqs
├── hooks/          # use-cart, use-wishlist, use-hydrated, use-scrolled
├── lib/            # constants, filters, product queries, price formatting, validation, persistent store
└── types/
```

## Configuration

Edit `src/lib/constants.ts` for the brand name, contact details, social URLs, WhatsApp number
(`WHATSAPP_NUMBER`, digits with country code), free-shipping threshold and shipping fee. Demo coupons and the rotating
announcement messages live in `src/data/offers.ts`.

## Data and images

- `src/data/products.ts` holds 19 products (8 sarees, 6 lehengas, 5 dupattas) with category-specific measurements.
- Photos are hot-linked from **Unsplash** (`src/data/images.ts`); each ID was checked to resolve. Detail shots are
  focal-point crops of the same photograph. Images that fail to load swap to an on-brand placeholder
  (`ImageWithFallback`). For production, download licensed images into `public/images/*` and update `images.ts`.
- Remote hosts allowed in `next.config.ts`: `images.unsplash.com`, `images.pexels.com`.

## Frontend-only behaviour

| Feature | What actually happens |
|---|---|
| Checkout | Validates the form, shows a "demo confirmation", clears the cart. No order, payment or email. |
| Sign-in / sign-up | Validates fields and opens a demo dashboard held in memory only. |
| Forms (contact, wholesale, newsletter, back-in-stock) | Validated client-side; success states say nothing was sent. |
| PIN code check, tracking, reviews, video | Demo UI with generated or static content. |

Cart, wishlist and language are stored in `localStorage` (`amagi.*` keys).

## Before going live

1. Replace placeholder brand details, policies, About-page story and testimonials/reviews with real content.
2. Swap hot-linked photos for licensed local assets and add real alt text where needed.
3. Add a backend (catalogue, orders, payments, auth) and replace the stores in `src/context` and the data in `src/data`.
4. Remove the demo notices and the "Demo" labels on checkout, account and policy pages.

## Quality notes

- **Responsive:** audited on all 26 routes at 320, 375, 430, 768, 1024, 1280 and 1440px — no horizontal overflow,
  clipped text or broken images. The full desktop navigation starts at 1280px; below that the hamburger layout is used.
- **Accessibility:** one `h1` per page, labelled form controls, keyboard-reachable menus and dialogs, visible focus rings,
  reduced-motion support, and text colours checked against WCAG AA. The brand "muted" colour was darkened slightly from
  `#81777a` to `#74696d` (and the dark rose to `#9c4f65`) so small text reaches 4.5:1 contrast.
- **Images:** all 70 distinct image URLs were verified to resolve; `ImageWithFallback` retries once and then shows a
  branded placeholder.

---

# Demo Admin — ecommerce admin panel (frontend demo)

A premium admin panel for the same boutique, at **`/admin`** (the storefront does not link to it; go to the URL
directly). Like the storefront it is **frontend-only**: no backend, API, database, authentication, payment, shipping or
notification service. Everything runs on fictional seed data plus `localStorage`, and screens say so where it matters.

## Using the demo

- Changes (orders, stock, coupons, settings, …) persist in your browser under `amagi.admin.*` keys. Use the profile
  menu's reset option to restore all seed data.
- "Today" in the admin is fixed to **29 Nov 2026** so seeded dates, charts and coupon statuses stay consistent.
- Images you pick in forms are read in the browser only (resized data URLs) — nothing is uploaded.
- Emails, restock notices, refunds and invoices are simulated; GSTIN, customers, phone numbers and addresses are fictional.

## Admin routes

| Area | Routes |
|---|---|
| Overview | `/admin` — KPIs, revenue and sales charts, recent orders, low stock, top products |
| Catalog | `/admin/products` (+ `/new`, `/[id]`), `/admin/categories`, `/admin/collections`, `/admin/inventory` |
| Sales | `/admin/orders` (+ `/[id]`), `/admin/cancellations`, `/admin/returns`, `/admin/refunds`, `/admin/invoices` |
| Customers | `/admin/customers` (+ `/[id]`), `/admin/wholesale?tab=customers\|enquiries\|pricing` |
| Marketing | `/admin/discounts?tab=coupons\|offers`, `/admin/banners`, `/admin/featured-collections`, `/admin/reviews` |
| Analytics | `/admin/reports?tab=sales\|revenue\|inventory` (CSV export) |
| Communication | `/admin/notifications?tab=overview\|back-in-stock` |
| Configuration | `/admin/settings` and `/general`, `/languages`, `/shipping`, `/payments`, `/tax`, `/policies` |

Seeded coupons: `WELCOME10`, `FESTIVE15`, `ETHNIC500` (plus a few extras in different states). Press <kbd>Ctrl</kbd>+<kbd>K</kbd>
for the admin search.

## Admin structure

```
src/
├── app/(store)/        # storefront routes (own layout)
├── app/admin/          # admin routes (own shell: sidebar, navbar, breadcrumbs)
├── components/admin/   # layout, common (tables, dialogs, form controls), then one folder per area
├── data/admin/         # seeded demo data per area
├── lib/admin/          # formatting, analytics, invoices, order workflow, demo-storage, schemas
└── types/admin/
```

Forms use React Hook Form + Zod; charts use Recharts; the admin theme is scoped to `.admin-theme` in `globals.css`.

## Admin quality notes

- **Responsive:** 37 admin screens audited at 320, 375, 414, 768, 1024, 1280 and 1440px — no horizontal overflow, broken
  images or missing `h1`. Wide tables scroll inside their cards; the sidebar becomes a drawer below 768px.
- **Touch and accessibility:** icon buttons and switches have accessible names and enlarged tap areas, dialogs trap
  focus and close with Escape, status tabs scroll without visible scrollbars, and invoices print cleanly via the
  browser's print dialog (`@media print` in `globals.css`).
- **Known limits:** Telugu is listed in settings but disabled (the storefront has English and Hindi only); settings and
  policies don't change the storefront; invoice and GST output is a preview, not tax or accounting advice.
