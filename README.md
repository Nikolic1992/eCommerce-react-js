# Shopfinity

An online shop for clothing, shoes and electronics. It runs on the public
[Route eCommerce API](https://ecommerce.routemisr.com/), with Clerk for sign-in.

**Stack:** React 19, TypeScript (strict), Vite, TanStack Query, TanStack Router,
Tailwind CSS v4, shadcn/ui, React Hook Form, Zod, Clerk.

## Getting started

Needs Node.js 22.12 or newer.

```bash
npm install
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
npm run dev
```

| Variable                     | Required     | Purpose                                                                 |
| ---------------------------- | ------------ | ----------------------------------------------------------------------- |
| `VITE_API_URL`               | No           | Route API address. Defaults to `https://ecommerce.routemisr.com`.       |
| `VITE_CLERK_PUBLISHABLE_KEY` | For accounts | From the [Clerk dashboard](https://dashboard.clerk.com), under API keys |

Without a Clerk key the shop still runs. Sign-in, account and checkout pages
explain that they need one.

| Command             | What it does                   |
| ------------------- | ------------------------------ |
| `npm run dev`       | Development server             |
| `npm run typecheck` | TypeScript                     |
| `npm run lint`      | ESLint                         |
| `npm test`          | Unit tests                     |
| `npm run format`    | Prettier                       |
| `npm run build`     | Type-check and build to `dist` |
| `npm run preview`   | Serve the production build     |

This is a single-page app, so the host must serve `index.html` for unknown paths.

## Structure

```
src/
  main.tsx, router.tsx, AppLayout.tsx
  pages/        one component per route
  components/   shared components; ui/ holds shadcn/ui primitives
  hooks/        TanStack Query hooks and small UI hooks
  services/     Route API calls; http.ts is the only place that uses fetch
  schemas/      Zod schemas for API responses, forms and URL state
  store/        React contexts: auth, and the bag and wishlist on this device
  lib/          pure helpers: filtering, merging, formatting
  types/        types inferred from the schemas
```

## How it works

**Catalogue.** All 56 products are loaded once, cached, and filtered in memory.
The API can't do this correctly: its `keyword` search always returns nothing, and
its price filter and sorting ignore sale prices. A much larger catalogue would
need server-side filtering. Filters, sorting and paging live in the URL.

**Two accounts.** Clerk handles identity, but the Route API has its own accounts
and can't verify a Clerk session. Placing orders therefore needs a separate
"store account", which shoppers connect explicitly. Its token is kept in memory
only, never in browser storage, so a page reload disconnects it.

**Bag and wishlist.** Both work for guests and are saved on the device. Once a
store account is connected they are synced with optimistic updates. Reconnecting
runs a three-way merge (`lib/merge.ts`), so items removed while disconnected stay
removed and changes from other devices still arrive.

## Limits of the Route API

- **Its orders are public.** Anyone can read the names, emails, phone numbers and
  addresses stored in it. The app says so and offers made-up details.
- **It prices in Egyptian pounds.** The shop shows approximate Australian dollars
  at a fixed rate (`lib/currency.ts`). Checkout and orders stay in EGP, because
  that is what gets recorded and charged.
- **It only accepts Egyptian phone numbers** at sign-up, so the app sends a sample
  one instead of asking.
- **It ignores sale prices** when it totals a cart. Checkout shows the difference
  before an order is placed.
- **It doesn't check stock,** so the app caps quantities itself.
- **It has no price quote.** Delivery (EGP 100) and tax (EGP 20) on cash orders
  are estimates based on real responses. Confirmations show the API's figures.
- **Card payments** use Stripe's hosted page in the API's own test mode. No Stripe
  key is involved here. Stripe returns to `/allorders`, without proof of payment.
- Only three of its ten categories contain products; the rest are hidden.
- The newsletter form is UI only and says so when submitted.
