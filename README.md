# Product. — E-Commerce Storefront

A working Next.js storefront built from a 28-section product/business spec I wrote first, then implemented — a deliberate spec-to-code process rather than code written ad hoc.

The spec itself is its own portfolio piece — a process/requirements-mapping document, not just app documentation — written up separately at [**professional-portfolio/ecommerce-brand-onboarding-map**](https://github.com/L2LML/professional-portfolio/tree/main/ecommerce-brand-onboarding-map). A copy is also included here for reference: **[`docs/brand-onboarding-map.html`](./docs/brand-onboarding-map.html)**.

## What's built

This is the storefront phase (Sections 05, 09–14 of the spec) — real, working code, not a mockup:

- **Homepage, Search/Browse, Product Detail** — category filters, search, low-stock badges
- **Cart** — persisted client-side, re-checks live stock on load and blocks checkout if an item sold out or was removed since being added (instead of finding out after filling in shipping)
- **Checkout** — split shipping-form / sticky-order-summary layout, card payments via Stripe (test mode), with distinct error messages for a declined card vs. a setup failure rather than one generic error
- **Authentication** — real sign-up/sign-in (bcrypt-hashed passwords, Auth.js JWT sessions), server-side route protection on `/account`, order history scoped to the signed-in user — not the insecure "look up by email" pattern a first pass might reach for
- **Guest checkout** — still fully supported unauthenticated, per the spec's own rule that an account should never be required to buy something

Not built yet (later phases in the spec, not started): Saved Lists/Registry, Bitcoin payments, the Admin/Vendor Dashboard, Analytics, the Seasonal Catalog, and everything past this MVP slice.

## Why this exists

Most portfolio projects show the code. This one also shows the *thinking* before the code — the spec document walks through 28 areas (checkout error states, fraud-detection signals, a content-moderation policy, what payment compliance actually requires) that a real e-commerce build has to answer, before a single line of app code got written. The storefront is that spec's first slice, actually working.

## Tech stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS
- **Prisma** + SQLite for local data (swaps to hosted Postgres for a real deploy)
- **Auth.js** (NextAuth v5) — Credentials provider, JWT sessions, bcrypt password hashing
- **Stripe** (test mode) for card checkout
- **Zustand** for cart state (persisted to `localStorage`, guest-friendly)

## Getting it running

```bash
npm install
npm run seed      # builds the DB and populates categories + products
npm run dev        # http://localhost:3000
```

Sign-up/sign-in work immediately — no external setup required. Checkout needs Stripe test keys (see below).

## Before checkout will work

Checkout needs real Stripe **test-mode** keys — this app never fabricates or guesses at them. Get your own free ones:

1. Create a free account at https://dashboard.stripe.com/register (no live business details needed to use test mode).
2. Go to https://dashboard.stripe.com/test/apikeys.
3. Copy the **Publishable key** and **Secret key** (both start with `pk_test_` / `sk_test_`) into `.env`, replacing the `REPLACE_ME` placeholders.
4. Restart `npm run dev`.
5. Test the flow with card `4242 4242 4242 4242`, any future expiry, any CVC.

No real money moves in test mode. Never put a **live** key (`sk_live_...`) in this file, and never commit `.env` — it's already gitignored, along with `AUTH_SECRET` (a locally generated session-signing secret, regenerate your own rather than reusing one from version control).

## Going from this to an actual live site

This is a local MVP, not a deployed site. Turning it into something with a real URL still needs, roughly in order:

1. A hosted Postgres database (swap the `sqlite` provider in `prisma/schema.prisma`) — Neon, Supabase, or Railway all have free tiers.
2. A deploy target — Vercel is the simplest fit for Next.js.
3. Real product photography and copy, replacing the seed data in `prisma/seed.ts` (the seed images are stand-ins, not final product photos).
4. Switching Stripe from test keys to live keys — only after actually ready to accept real payments, and only by the account owner, in their own Stripe dashboard.
5. A real domain, and a fresh `AUTH_SECRET` generated for production.

None of that happens automatically — each step is a deliberate, confirmable decision, not something to script through silently.

## Project structure

```
docs/
  brand-onboarding-map.html   the 28-section product/business spec this was built from
src/
  app/                 routes (App Router)
    page.tsx             Homepage
    search/              Search/Browse
    products/[slug]/     Product Detail
    cart/                Cart (live stock re-check)
    checkout/            Checkout (split layout) + success
    account/             Order history (session-protected)
    sign-in/, sign-up/   Auth pages
    api/checkout/        Creates Order + Stripe PaymentIntent (server-side price validation)
    api/cart-check/      Live stock/existence check for cart items
    api/signup/          Hashes password, creates user
    api/auth/[...nextauth]/  Auth.js route handler
  auth.ts               Auth.js config (Credentials provider, JWT callbacks)
  components/           shared UI + client components
  lib/                  Prisma client, Stripe client, cart store, formatting, stock helpers
prisma/
  schema.prisma         data model (Product, Category, Order, User)
  seed.ts               sample categories/products
```
