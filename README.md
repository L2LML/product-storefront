# Product. — Storefront (MVP)

The first build phase of the site spec'd out in the **Brand Onboarding Map**
(see `~/Projects/E-Commerce-Brand-Onboarding-Map/`). This covers just the
storefront: Homepage, Search/Browse, Product Detail, Checkout, and a basic
Account lookup — matching Sections 10, 11, 13, 05, and 09 of the map.

Not built yet (later phases): Saved Lists/Registry, Bitcoin payments, the
Admin/Vendor Dashboard, the Seasonal Catalog, real account authentication,
and everything else in the map past this MVP slice.

## Stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS
- **Prisma** + SQLite for local data (swap for hosted Postgres before going live)
- **Stripe** (test mode) for card checkout
- **Zustand** for cart state (persisted to `localStorage`, guest-friendly)

## Getting it running

```bash
npm install
npm run seed      # populates categories + products
npm run dev        # http://localhost:3000
```

## Before checkout will work

Checkout needs real Stripe **test-mode** keys — this app never fabricates or
guesses at them. Get your own free ones:

1. Create a free account at https://dashboard.stripe.com/register (no live
   business details needed to use test mode).
2. Go to https://dashboard.stripe.com/test/apikeys.
3. Copy the **Publishable key** and **Secret key** (both start with `pk_test_`
   / `sk_test_`) into `.env`, replacing the `REPLACE_ME` placeholders.
4. Restart `npm run dev`.
5. Test the flow with card `4242 4242 4242 4242`, any future expiry, any CVC.

No real money moves in test mode. Never put a **live** key (`sk_live_...`) in
this file, and never commit `.env` — it's already gitignored.

## Going from this to an actual live site

This is a local MVP, not a deployed site. Turning it into something with a
real URL still needs, roughly in order:

1. A hosted Postgres database (swap the `sqlite` provider in
   `prisma/schema.prisma`) — Neon, Supabase, or Railway all have free tiers.
2. A deploy target — Vercel is the simplest fit for Next.js.
3. Real product photography and copy, replacing the seed data in
   `prisma/seed.ts` (the seed images are stand-ins, not final product photos).
4. Switching Stripe from test keys to live keys — only after you're ready to
   actually accept real payments, and only by you, in your own Stripe
   dashboard.
5. A real domain.

None of that should happen automatically — each step is a deliberate,
confirmable decision, not something to script through silently.

## Project structure

```
src/
  app/                 routes (App Router)
    page.tsx            Homepage
    search/             Search/Browse
    products/[slug]/    Product Detail
    cart/               Cart
    checkout/           Checkout + success
    account/            Order lookup by email
    api/checkout/       Creates Order + Stripe PaymentIntent
    api/orders/         Looks up paid orders by email
  components/          shared UI + client components
  lib/                 Prisma client, Stripe client, cart store, formatting
prisma/
  schema.prisma        data model
  seed.ts              sample categories/products
```
