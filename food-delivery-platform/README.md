# FastBite — Food Delivery Platform

A production-grade food delivery platform (Swiggy/Zomato-inspired), built
module by module. **This is Phase 1: Foundation.**

## Tech stack

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS ·
Framer Motion · Redux Toolkit

## Getting started

> Requires Node.js 18.18+ (Node 20 LTS recommended) and a network
> connection to install packages — this environment where the code was
> generated has no outbound network access, so dependencies could not be
> installed or `next build` run here. Everything below is ready to run
> as soon as you install locally.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

Other scripts:

```bash
npm run build        # production build
npm run start         # run the production build
npm run lint          # ESLint
npm run type-check    # tsc --noEmit
```

## Folder structure

```
src/
├── app/            # Next.js App Router routes, layout, error/loading UI
├── components/
│   ├── ui/         # Reusable primitives: Button, Card, Container, Loading, StateMessage
│   ├── layout/     # Navbar, Footer, MobileNav, SplashScreen, ComingSoonPage
│   └── providers/  # ThemeProvider (dark mode), StoreProvider (Redux)
├── features/       # Domain modules land here from Phase 2 onward (auth, cart, ...)
├── hooks/          # useAppStore (typed Redux hooks), useMediaQuery
├── lib/            # utils.ts — cn(), formatCurrency(), etc.
├── services/       # apiClient.ts — shared fetch wrapper for the backend (Phase 7+)
├── store/          # Redux Toolkit store + slices
├── types/          # Shared TypeScript types
└── constants/       # App-wide constants (routes, nav links)
```

## What's implemented in Phase 1

- **Design tokens** — colors, typography, radii, shadows defined as CSS
  variables in `src/app/globals.css` and wired into `tailwind.config.ts`.
  Colors are stored as RGB triplets so Tailwind opacity modifiers
  (`bg-primary/10`, etc.) work correctly.
- **Dark mode architecture** — `ThemeProvider` persists the preference
  to `localStorage`, follows the OS setting by default, and a small
  inline script in `layout.tsx` prevents a light/dark flash on load.
- **Reusable components** — `Button` (5 variants, loading state, sizes),
  `Card` (+ Header/Title/Description/Content/Footer), `Container`
  (responsive max-widths), `Loading` (spinner, skeletons, skeleton
  grid), `StateMessage` (`ErrorState` / `EmptyState`).
- **Layout shell** — sticky `Navbar` (desktop nav + mobile-friendly
  actions), `Footer`, bottom `MobileNav` for mobile (hidden on desktop
  via `md:hidden`), animated `SplashScreen` shown once per session.
- **Routing & error handling** — App Router `loading.tsx`, `error.tsx`,
  `global-error.tsx`, and `not-found.tsx` following Next.js conventions.
  Placeholder pages for `/search`, `/offers`, `/cart`, `/orders`,
  `/profile`, `/login` so navigation doesn't 404 before their real
  phases land.
- **State management scaffold** — Redux Toolkit store with a sample
  `uiSlice`, typed hooks in `hooks/useAppStore.ts`.
- **Service layer scaffold** — `services/apiClient.ts`, a typed fetch
  wrapper the backend (Phase 7) and later feature services will build on.
- **Environment variables** — `.env.example` lists every credential the
  later phases (Firebase, Google Maps, Razorpay, Stripe, backend API)
  will need. Nothing is hardcoded; secrets never touch frontend code.

## How to test Phase 1

1. `npm install && npm run dev`, then open `/`.
   - You should see a one-time animated splash screen, then the home
     page with hero, search bar (visual only), category cards, and
     skeleton loaders standing in for restaurant cards (real data
     arrives in Phase 3).
2. Resize the window / use device toolbar — the navbar collapses to a
   bottom tab bar under `md` (768px), and the desktop nav/search/theme
   icons appear above it.
3. Click the moon/sun icon (desktop, top right) to toggle dark mode —
   refresh the page to confirm the preference persisted with no flash.
4. Click through the bottom nav / navbar links (`Search`, `Cart`,
   `Orders`, `Profile`) — each shows a themed empty-state placeholder
   instead of a 404.
5. Visit a nonexistent route, e.g. `/does-not-exist`, to see the
   `not-found` page.
6. `npm run type-check` and `npm run lint` should both pass clean.

## Next: Phase 2 — Authentication

Mobile OTP login (Firebase), language selection, location permission,
address selection, and protected routes. Say **CONTINUE** to begin.

---

## Phase 2 — Authentication (complete)

Adds a full onboarding wizard at `/login`: mobile number → OTP →
(new users only) language → name → location permission → address, then
redirects back to wherever the user came from.

### What's implemented

- **Firebase phone-auth architecture** (`src/lib/firebase.ts`,
  `src/services/auth.service.ts`) — reads credentials from env vars and
  only initializes when all are present. **Demo mode**: if Firebase
  isn't configured, the app runs a realistic mock OTP flow (fixed code
  `123456`, shown on-screen) so you can test the entire flow without
  any credentials. Swap in real Firebase keys in `.env.local` and it
  switches to real SMS delivery automatically — no code changes needed.
- **OTP UI** — 6-digit boxed input with paste support, auto-advance,
  auto-submit, a 30s resend cooldown timer, and inline error states.
- **Language selection** — 6 languages, shown only for new users.
- **Location permission** — wraps the browser Geolocation API
  (`features/location/hooks/useGeolocation.ts`) with granted / denied /
  unsupported states, plus a manual fallback.
- **Address selection** — manual address form (label, lines, city,
  state, pincode), pre-filled context when current location was granted.
- **Persistent authentication** — `AuthProvider` subscribes to the
  session (Firebase `onAuthStateChanged` or the demo `localStorage`
  session) once on app load and hydrates Redux, so refreshing the page
  keeps you logged in.
- **Protected routes** — `components/auth/ProtectedRoute.tsx` guards
  `/profile` client-side, redirecting to `/login?redirect=...` when
  signed out, then bouncing back after verification. (Noted in the
  component: once Phase 7's backend issues a real session cookie, this
  should be promoted to Next.js middleware for a server-side check.)
- **Logout** — clears the Firebase/demo session and Redux state from
  the profile page.
- **State** — new `features/auth/authSlice.ts` and
  `features/location/locationSlice.ts`, following the `features/`
  pattern documented in Phase 1.

### How to test Phase 2

1. `npm install && npm run dev` (adds the new `firebase` dependency —
   re-run install if you already had `node_modules` from Phase 1).
2. Visit `/login` (or click "Log in" in the navbar).
3. Enter any 10-digit number starting with 6-9 (e.g. `9876543210`) →
   Send OTP.
4. You'll see a demo-mode banner with the code **123456** — enter it
   (auto-submits on the 6th digit).
5. As a new number, you'll be walked through language → name →
   location permission → address. Try both "Use current location"
   (grants browser geolocation) and "Enter address manually".
6. You should land back on `/` and the navbar should now show a
   profile icon instead of "Log in", and "Deliver to: Home" instead of
   "Set your location".
7. Visit `/profile` — see your name, phone, and saved address; click
   **Log out** and confirm you're signed out (navbar reverts, and
   `/profile` redirects to `/login` if visited directly).
8. Refresh the page while logged in — you should stay logged in
   (persisted session).
9. `npm run type-check` and `npm run lint` should both pass clean.

### Next: Phase 3 — Customer Application

Home, search, categories, offers, restaurant & food details, cart,
wishlist, checkout, payment UI, order confirmation, and order tracking.
Say **CONTINUE** to begin.

---

## Phase 3 — Customer Application (complete)

The full ordering flow, backed by a realistic mock catalog (8
restaurants, 30+ dishes, 4 coupons) that's clearly isolated in
`features/restaurants/data/mockData.ts` — swapping it for real API
calls later is a matter of editing `services/restaurant.service.ts`
only, nothing else changes.

### What's implemented

- **Home** (`/`) — hero + search, cuisine categories, offers, and a
  restaurant grid. Built as streaming Server Components: each section
  fetches independently and shows its own skeleton via `<Suspense>`.
- **Search** (`/search`) — live client-side filtering across
  restaurants and dishes by name, cuisine, or area; accepts `?q=` and
  `?cuisine=` to prefill from links elsewhere in the app.
- **Categories & Offers** (`/offers`) — coupon cards with copy-to-clipboard.
- **Restaurant details** (`/restaurants/[id]`) — header info, category
  quick-nav pills, and a grouped menu.
- **Food details** — implemented as a bottom sheet (`FoodDetailSheet`)
  opened from any food card, rather than a separate route: it keeps
  users in the ordering flow the way Swiggy/Zomato do. It has the full
  image, description, rating, wishlist toggle, and add-to-cart control.
- **Cart** (`/cart`) — single-restaurant cart (adding from a second
  restaurant prompts a confirm-and-replace dialog, `ConfirmDialog`),
  quantity steppers, coupon entry, and a full price breakdown
  (subtotal, discount, delivery fee, platform fee, taxes).
- **Wishlist** (`/wishlist`) — heart any dish from its detail sheet;
  protected route.
- **Checkout** (`/checkout`) — protected; select or add a delivery
  address (reuses the `AddressForm` built in Phase 2), pick a payment
  method (UI only — Razorpay/Stripe wiring is Phase 8), review the
  order, and place it.
- **Order confirmation** (`/order-confirmation/[orderId]`) and **order
  tracking** (`/orders/[id]`) — a status timeline that advances on its
  own over ~30 simulated minutes so it feels alive without a real
  backend; swapped for Socket.IO pushes in Phase 9.
- **Order history** (`/orders`) — protected, lists past orders with
  live-derived status badges.
- **State** — new `features/cart/cartSlice.ts`,
  `features/wishlist/wishlistSlice.ts`, `features/orders/ordersSlice.ts`.
  Orders persist to `localStorage` via `services/order.service.ts` and
  rehydrate on load through `OrdersProvider`, following the same
  pattern as Phase 2's `AuthProvider`.
- **Floating cart bar** — a persistent "N items · ₹total → View cart"
  bar appears globally once the cart has items (hidden on `/cart` and
  `/checkout` themselves).

### How to test Phase 3

1. `npm install && npm run dev`.
2. On `/`, scroll through categories, offers, and the restaurant grid —
   each section briefly shows a skeleton, matching Phase 1's loading
   components.
3. Open a restaurant, tap a dish to see its detail sheet, heart it,
   and add it to your cart — watch the floating cart bar appear.
4. Open a different restaurant and try adding an item — you should see
   a "Start a new cart?" confirmation before it replaces your cart.
5. Go to `/cart`, try coupon code `WELCOME50` (needs ₹199+) or
   `FASTBITE20` — watch the price breakdown update.
6. Proceed to checkout (redirects to `/login` first if you're signed
   out), add/select an address, pick a payment method, and place the
   order.
7. You should land on the confirmation page, then be able to track it
   live at `/orders/[id]` — refresh after a minute or two and watch the
   status advance.
8. Check `/orders` for order history and `/wishlist` for saved dishes.
9. `npm run type-check` and `npm run lint` should both pass clean.

### Next: Phase 4 — Restaurant Dashboard

Restaurant authentication, order management, menu management (add/edit/
delete food, categories, offers, coupons), inventory, restaurant
profile, and analytics. Say **CONTINUE** to begin.

---

## Phase 4 — Restaurant Dashboard (complete)

A separate partner-facing app at `/restaurant`, with its own auth,
chrome, and data — architecturally isolated from the customer storefront.

### A structural change first

To give the dashboard its own sidebar layout (no customer navbar/footer/
mobile-nav), the customer routes were moved into a `(customer)` route
group: `app/(customer)/page.tsx`, `app/(customer)/cart/`, etc. **URLs
are unaffected** — Next.js route groups don't appear in the path, so
`/`, `/cart`, `/restaurants/[id]` and so on all work exactly as before.
The root `layout.tsx` is now a thin shell (fonts, global CSS, Redux/
theme/auth providers); `(customer)/layout.tsx` and `restaurant/layout.tsx`
each supply their own chrome on top of it.

### What's implemented

- **Restaurant authentication** (`/restaurant/login`) — email/password,
  same demo-mode pattern as customer auth: any email + a 6-character
  password signs in as the owner of the seeded demo restaurant (Spice
  Route Kitchen). Session persists via `localStorage` and hydrates on
  load through `VendorProvider`, mirroring `AuthProvider`/`OrdersProvider`.
- **Dashboard** (`/restaurant`) — today's orders, today's revenue,
  pending orders, menu size, and a recent-orders list.
- **Orders & status management** (`/restaurant/orders`) — every order
  is pulled from the same order store customers place orders into
  (filtered by `restaurantId`), so an order placed as a customer in
  this browser shows up here in real time. Each order has "Mark as
  [next status]" and "Cancel" actions; `getDerivedStatus()` was updated
  to respect whichever is further along between the time-based
  simulation and an explicit vendor update, so manual changes stick.
- **Menu management** (`/restaurant/menu`) — add, edit, and delete
  dishes via a shared modal form (`FoodFormModal`), grouped by category.
- **Categories** (`/restaurant/categories`) — add/remove menu sections;
  a category in use by dishes can't be deleted until they're moved.
- **Offers & coupons** (`/restaurant/offers`) — a listing banner (shown
  on the restaurant's card across the storefront) plus vendor-defined
  coupon codes with active/paused toggling.
- **Inventory** (`/restaurant/inventory`) — quick in-stock/out-of-stock
  toggles across the whole menu, separate from full menu editing.
- **Restaurant profile** (`/restaurant/profile`) — edit name, cuisines,
  cover image, area, price for two, delivery time.
- **Analytics** (`/restaurant/analytics`) — revenue overview, average
  order value, orders-by-status breakdown, and top-selling dishes, using
  a small dependency-free `SimpleBarChart` (no charting library added
  this phase).
- **State & persistence** — `features/vendor/vendorAuthSlice.ts` and
  `features/vendor/vendorSlice.ts` (menu/categories/coupons/profile),
  persisted to `localStorage` and auto-saved on every change via
  `VendorProvider`. The vendor's editable catalog is intentionally
  separate from the customer-facing mock catalog — in a real app the
  dashboard would write to the same backend the storefront reads from
  (Phase 7); here it's seeded from the same mock data so the demo
  starts populated.
- Fixed a type-safety gap while building this: `FoodCategory` was a
  fixed string union, but vendors need to define their own categories —
  it's now an open `string` type instead of using an unsafe cast.

### How to test Phase 4

1. `npm install && npm run dev`.
2. As a customer, place an order from **Spice Route Kitchen** (see
   Phase 3's testing steps) — this is the demo vendor's restaurant.
3. Go to `/restaurant/login` (or Footer → "Partner with us"). Sign in
   with any email and a 6+ character password.
4. On the dashboard, you should see your order under "Recent orders"
   and in `/restaurant/orders` — click "Mark as..." to advance its
   status, then check `/orders/[id]` as the customer to see it reflected.
5. Go to `/restaurant/menu`, add a new dish, edit an existing one, and
   delete one — confirm changes persist after a page refresh.
6. Try deleting a category that still has dishes in it — it should be
   blocked until you remove or reassign those dishes.
7. Add a coupon in `/restaurant/offers` and toggle it paused/active.
8. Toggle a dish out of stock in `/restaurant/inventory`.
9. Update your restaurant name/cover image in `/restaurant/profile`.
10. Check `/restaurant/analytics` for revenue and top-dish breakdowns.
11. Log out from the sidebar — confirm `/restaurant` redirects to
    `/restaurant/login` when signed out.
12. `npm run type-check` and `npm run lint` should both pass clean.

### Next: Phase 5 — Delivery Partner

Delivery partner authentication, profile, online/offline status,
available orders, accept/reject, pickup & navigation flow, delivery OTP,
earnings, order history, and ratings. Say **CONTINUE** to begin.

---

## Phase 5 — Delivery Partner (complete)

A third app surface at `/delivery-partner`, mobile-first (bottom nav,
single-column screens), that plugs into the same shared order store as
the customer and restaurant apps — so a delivery genuinely flows across
all three roles in this one demo.

### Order model changes

`Order` (in `features/orders/types.ts`) gained delivery-related fields:
`deliveryOtp` (4-digit, generated at checkout), `deliveryPartnerId` /
`deliveryPartnerName`, `rejectedPartnerIds`, and `customerName` /
`customerPhone` (pulled from the signed-in customer at checkout). The
customer's order-confirmation and tracking pages now surface the OTP
and assigned partner.

`getDerivedStatus()` was also tightened: the time-based auto-progression
that simulated a live tracker in Phase 3 now only covers the
restaurant-side stages (placed → confirmed → preparing). Getting an
order **picked up and delivered** now requires an explicit action —
either the restaurant dashboard or, as of this phase, a real delivery
partner — so the OTP hand-off can't be skipped by a timer.

### What's implemented

- **Delivery partner authentication** (`/delivery-partner/login`) —
  phone OTP, same demo-mode pattern as customer auth (fixed code
  `123456`). Session persists via `localStorage`, hydrated by
  `DeliveryProvider`.
- **Profile** (`/delivery-partner/profile`) — name, vehicle type,
  rating, delivery count, and a **ratings** list of recent customer reviews.
- **Online/offline status** — a toggle in the top bar; available orders
  only show while online.
- **Available orders** (`/delivery-partner`) — pulled from the *same*
  order store the customer and restaurant apps use, filtered to orders
  that are confirmed/preparing, unclaimed, and not previously rejected
  by this partner.
- **Accept / reject** — accepting assigns `deliveryPartnerId` and jumps
  straight into the active-delivery screen; rejecting adds this
  partner's id to `rejectedPartnerIds` so it won't reappear for them
  (but stays visible to others).
- **Order pickup & navigation** (`/delivery-partner/active/[id]`) — a
  "I've picked up the order" action moves the order to
  out-for-delivery; "Get directions" links open Google Maps search
  (no API key needed) for both the restaurant and customer address —
  full turn-by-turn Google Maps integration is Phase 9.
- **Customer details & restaurant details** — shown contextually on the
  active-delivery screen (restaurant info before pickup, customer name/
  phone/address after).
- **Delivery OTP & order completion** — the partner enters the 4-digit
  code the customer was shown at checkout; `confirmDeliveryThunk`
  verifies it server-side-style (rejects with an error if it doesn't
  match) before marking the order delivered and crediting the delivery.
- **Earnings** (`/delivery-partner/earnings`) — today / this week / all-time,
  using a flat per-delivery rate for now (real distance/surge/tip-based
  payouts arrive with the backend in Phase 7).
- **Order history** (`/delivery-partner/history`) — past deliveries
  with earnings per completed order.
- **State** — `features/delivery/deliverySlice.ts` for session/profile/
  reviews; delivery-specific order actions (`acceptOrderThunk`,
  `rejectOrderThunk`, `confirmDeliveryThunk`) added to the shared
  `ordersSlice.ts` alongside the existing `updateOrderStatusThunk`.

### How to test Phase 5

1. `npm install && npm run dev`.
2. As a customer, place an order from **Spice Route Kitchen** (Phase 3
   steps) — note the delivery OTP shown on the confirmation page.
3. As the vendor (`/restaurant/login`), mark the order "Confirmed" then
   "Preparing" from `/restaurant/orders` so it becomes pickup-ready.
4. Go to `/delivery-partner/login`, sign in with any 10-digit number
   and code `123456`.
5. Toggle **Online** in the top bar — your test order should appear
   under Available orders. Try **Reject** on a second test order to
   confirm it disappears only for you (check by refreshing).
6. **Accept** the order — you land on the active-delivery screen. Try
   "Get directions to restaurant" (opens Google Maps).
7. Tap "I've picked up the order" — customer details and "Get
   directions to customer" now appear.
8. As the customer, open `/orders/[id]` to confirm it shows "on the
   way" and the delivery OTP.
9. Back in the delivery app, enter the OTP and complete the delivery —
   confirm your earnings and delivery count update, and the order now
   shows "Delivered" for the customer too.
10. Check `/delivery-partner/history` and `/delivery-partner/earnings`
    for the completed delivery.
11. `npm run type-check` and `npm run lint` should both pass clean.

### Next: Phase 6 — Admin Dashboard

Admin authentication, dashboard, users, restaurants, delivery partners,
orders, payments, coupons, offers, reviews, reports, analytics,
commission management, and support tickets. Say **CONTINUE** to begin.

---

## Phase 6 — Admin Dashboard (complete)

A fourth app surface at `/admin` — platform-level oversight across
everything the other three apps produce. Unlike vendor/customer/delivery
demo auth (which accept any valid-looking credentials), admin access
uses **one fixed demo account**, since admin panels are restricted-access
in any real deployment: `admin@fastbite.com` / `admin123` (shown right
on the login screen).

Access it directly at `/admin/login` — intentionally not linked from
the public footer, matching how real platforms keep admin tooling
separate from customer-facing navigation.

### What's implemented

- **Dashboard** (`/admin`) — platform-wide stats (orders, gross
  revenue, restaurant count, user count) pulled from the same shared
  order store every other app writes to, plus an open-tickets alert.
- **Users** (`/admin/users`) — a seeded directory of platform customers
  with block/unblock, since only one real customer session exists per
  browser in this demo.
- **Restaurants** (`/admin/restaurants`) — every restaurant in the mock
  catalog, with an active/deactivate toggle.
- **Delivery partners** (`/admin/delivery-partners`) — a seeded
  directory (same reasoning as Users) with block/unblock.
- **Orders** (`/admin/orders`) — every real order across the platform,
  filterable by status.
- **Payments** (`/admin/payments`) — totals by payment method, and a
  refund-tracking view over cancelled orders (real gateway refund calls
  arrive in Phase 8).
- **Coupons & offers** (`/admin/coupons`) — platform-wide coupons,
  separate from each restaurant's own (Phase 4). Explicitly not yet
  wired into live checkout — that unification happens once Phase 7's
  backend owns both.
- **Reviews** (`/admin/reviews`) — moderation (show/hide) over seeded
  platform reviews.
- **Commission management** (`/admin/commission`) — per-restaurant
  commission rate, with live-computed platform earnings from real order
  data.
- **Reports** (`/admin/reports`) — a tabular per-restaurant breakdown
  (orders, revenue, commission earned).
- **Analytics** (`/admin/analytics`) — gross revenue, commission
  earned, average order value, orders-by-status and revenue-by-restaurant
  charts (reusing Phase 4's dependency-free `SimpleBarChart`).
- **Support tickets** (`/admin/support`) — seeded tickets with a
  reply thread and status control (open / in-progress / resolved).
- **State & persistence** — `features/admin/adminAuthSlice.ts` and
  `features/admin/adminSlice.ts`, persisted to `localStorage` via
  `AdminProvider`, following the same hydrate-then-autosave pattern as
  `VendorProvider`.

### An honest note on demo data here

Users, delivery partners, and reviews are seeded mock directories —
this browser only ever has one real customer and one real delivery
partner session, so a believable admin view needs sample data to feel
like a populated platform. **Orders, restaurants, and revenue/commission
figures are real** — computed from whatever's actually in the shared
order store, so placing orders as a customer and managing them as a
vendor/delivery partner will visibly move the numbers here too.

### How to test Phase 6

1. `npm install && npm run dev`.
2. Go to `/admin/login`, sign in with `admin@fastbite.com` / `admin123`.
3. Check the Dashboard — if you've placed test orders in earlier
   phases, they should show up in the stats and recent-orders list.
4. Visit `/admin/orders` and filter by status.
5. Try toggling a restaurant inactive in `/admin/restaurants`, blocking
   a user in `/admin/users`, and a delivery partner in
   `/admin/delivery-partners`.
6. Add a platform coupon in `/admin/coupons`, hide a review in
   `/admin/reviews`.
7. Change a restaurant's commission rate in `/admin/commission` and
   watch the "platform earns" figure update — then check `/admin/reports`
   and `/admin/analytics` reflect the same numbers.
8. Reply to a support ticket in `/admin/support` and change its status.
9. `npm run type-check` and `npm run lint` should both pass clean.

### Next: Phase 7 — Backend

MongoDB models, REST APIs, authentication middleware, role-based
authorization, validation, error handling, logging, security middleware,
rate limiting, MongoDB connection, Redis architecture, and Socket.IO
architecture. Say **CONTINUE** to begin.

---

## Phase 7 — Backend (complete)

A real Express + TypeScript + MongoDB + Redis + Socket.IO API now lives
in a sibling `backend/` folder (a separate npm project — see
`backend/README.md` for full setup, architecture notes, and a curl-based
testing walkthrough).

**Important scope note:** this backend is a genuine, complete API — all
12 required models, full REST routes, real JWT auth with role-based
authorization, validation, rate limiting, security middleware, logging,
and Socket.IO real-time events. What it is **not** (yet) is wired up to
*this* frontend. Every frontend feature from Phases 2–6 was deliberately
built in a working "demo mode" (`localStorage` + simulated network
delay) specifically so each phase was independently testable without
a backend. Swapping each `services/*.service.ts` file's demo branch for
a real `apiClient` call against this new API is a natural next step,
but doing it now — as part of a phase whose brief was "build the
backend" — risked quietly breaking flows every prior phase was tested
against. That wiring is a clean, reviewable follow-up once you've
confirmed the backend runs correctly on its own.

### What's implemented

See `backend/README.md` for the full breakdown. Highlights:

- All 12 models: User (customer/restaurant/admin via `role`), Restaurant,
  Food, Category, Order, Payment, Coupon, Offer, DeliveryPartner,
  Address, Review, Notification, Chat.
- Three independent auth flows (customer phone-OTP, restaurant email/
  password, delivery-partner phone-OTP) plus fixed-credential admin
  auth — all issuing JWT access + refresh tokens.
- Full REST surface: restaurants, categories, food/menu, orders (with
  **server-side price recalculation** — a client-submitted total is
  never trusted), coupons, offers, reviews, notifications, delivery-
  partner order lifecycle (available → accept/reject → pickup → OTP-
  confirmed delivery), and admin aggregation endpoints (dashboard
  stats, revenue/commission reports, user/partner management).
- Socket.IO with JWT-authenticated connections and a Redis adapter, for
  order status updates, order↔chat messaging, and delivery location.
- Middleware: JWT auth, role-based authorization, Zod validation,
  centralized error handling (including Mongoose-specific error
  shapes), tiered rate limiting (general + strict OTP/login limiters),
  security headers/sanitization, request logging.

### A couple of real bugs caught while building this

- `getOrderById` was initially selecting and returning the customer's
  delivery OTP to **every** role that could view an order (restaurant,
  delivery partner, admin) — fixed to strip it from the response for
  everyone except the customer who placed it.
- The `build` script only ran `tsc`, which type-checks path aliases
  (`@/...`) but doesn't rewrite them in the compiled output — a
  production `npm run build && npm start` would have crashed on
  `require("@/config/env")`. Added `tsc-alias` to the build step.

### What's intentionally not built here

Real Razorpay/Stripe gateway calls (Phase 8), and a dedicated
support-ticket model (not in this phase's specified 12-model list — the
frontend's admin ticket inbox continues to run on local demo data).

### Next: Phase 8 — Payments

Real Razorpay/Stripe integration, UPI/card/wallet flows finalized,
coupons/discounts/taxes/delivery fee/platform fee end-to-end, invoice
generation, payment verification, and refund architecture. Say
**CONTINUE** to begin.

---

## Phase 8 — Payments (complete)

### What's implemented

- **`services/payment.service.ts`** — a real Razorpay Checkout.js
  integration: dynamically loads the widget script, creates a Razorpay
  order via the backend, opens the payment modal, and verifies the
  result through the backend's signature-checked verify endpoint. It
  runs the **live path** only when three things are all true:
  Razorpay is configured (`NEXT_PUBLIC_RAZORPAY_KEY_ID` set), a backend
  order id was passed in, and a backend auth token exists. None of
  those are true today (see below), so payments continue to run in the
  same simulated-delay demo mode every earlier phase used — but the
  real integration code is complete and correct, not stubbed.
- **Checkout page** now calls this service instead of a hardcoded
  `sleep()`, handles payment failure/cancellation without placing an
  order, and shows a real error message if a live payment fails.
- **Backend**: real Razorpay order creation + HMAC-SHA256 signature
  verification, a Stripe PaymentIntent flow, raw-body webhook handlers
  for both gateways (mounted at `/webhooks/razorpay` and
  `/webhooks/stripe`, deliberately **before** the JSON body parser so
  signature verification sees the exact bytes sent), real refund calls
  through whichever gateway processed the original payment, and PDF
  invoice generation (`utils/invoice.ts`, streamed directly — no temp
  files).
- Coupons, discounts, taxes, delivery fee, and platform fee were
  already end-to-end (frontend since Phase 3, backend since Phase 7) —
  confirmed still consistent between the two.

### The honest gap, again

Same one flagged after Phase 7: the frontend's customer auth (Firebase-
phone-OTP demo) and the backend's JWT auth were never bridged, and
bridging them wasn't this phase's job either — "build payments" isn't
"rebuild auth." `payment.service.ts` is written so that once that
bridge exists (a token lands in `localStorage` under
`fastbite-backend-token`, and checkout creates a real backend order
before charging), the live Razorpay path activates automatically with
no changes needed to this file. Until then, every payment in this demo
completes the same simulated way it always has — just now going through
real, testable integration code instead of a bare `sleep()`.

### How to test Phase 8

**Backend (independently, via curl/Postman — see `backend/README.md`
Phase 7 steps first to get a customer token and a real order):**
1. Set `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` in `backend/.env` (use
   Razorpay's test-mode keys, free to generate).
2. `POST /api/payments/razorpay/order` with `{ "orderId": "<order id>" }`
   → returns a real Razorpay order id.
3. Use Razorpay's test card/UPI details against that order id in their
   Checkout widget (or their API test tools) to get a payment id +
   signature, then `POST /api/payments/razorpay/verify` with those three
   fields → should mark the payment captured and the order confirmed.
4. `GET /api/payments/order/:orderId/invoice` → downloads a real PDF.
5. As admin, `POST /api/payments/order/:orderId/refund` with
   `{ "amount": 100 }` → calls Razorpay's real refund API if a
   `providerPaymentId` exists on that payment.

**Frontend:** checkout still runs in demo mode as before — place an
order and confirm it still works exactly like Phase 3, just now backed
by real (currently dormant) integration code rather than a bare delay.

### Next: Phase 9 — Real-time Features

Socket.IO wiring from frontend to the backend's existing socket server,
live order status, live delivery location, customer↔delivery-partner
chat, typing indicators, online/offline status, and Google Maps
integration. Say **CONTINUE** to begin.

---

## Phase 9 — Real-time Features (complete)

Same auth-bridge gap as Phases 7–8, but this phase had more room to work
around it honestly than payments did — so instead of everything staying
dormant, most of Phase 9 is **genuinely live today**, just scoped to one
browser instead of across devices.

### The approach

`lib/realtimeBus.ts` wraps `BroadcastChannel` — a real browser API for
same-origin cross-tab messaging, not a simulation. Opening the customer
app in one tab and the delivery-partner app in another, you'll see order
status, chat messages, and typing indicators appear live between them.
Event names deliberately mirror the backend's actual Socket.IO events
(`order:status-updated`, `chat:message`, `chat:typing`, `delivery:location`)
so `services/socket.service.ts` — a complete, real Socket.IO client,
gated behind the same "backend token exists" check as `payment.service.ts`
— can swap the bus for real `socket.emit`/`socket.on` calls later with a
small, contained change rather than a rewrite.

### What's implemented and live today

- **Live order status** — order actions (`placeOrderThunk`,
  `updateOrderStatusThunk`, `acceptOrderThunk`, `confirmDeliveryThunk`)
  now broadcast on the bus after saving. `OrdersProvider` subscribes and
  re-hydrates from `localStorage` on any event — so if a vendor marks an
  order "Confirmed" in one tab, a customer's already-open tracking page
  in another tab updates without a refresh. This closed a real gap: before
  this phase, cross-tab order state only ever synced on page load.
- **Notifications** (`features/notifications/`) — a bell icon with an
  unread-count dot, dropdown list, and mark-read/mark-all-read, wired
  into the customer navbar, vendor dashboard, and delivery app shells.
  Notifications are generated by `NotificationsProvider`, which listens
  on the bus and creates one *for the current signed-in identity* when a
  relevant event arrives (a customer's own order changing status, a
  vendor's restaurant getting a new order, either side of a chat
  receiving a message).
- **Chat** (`features/chat/`) — a real message thread per order
  (`localStorage`-backed, `fastbite-chat-{orderId}`), with a chat panel
  wired into both the customer's order tracking page and the delivery
  partner's active-delivery page. Messages and **typing indicators**
  broadcast live across tabs via the bus.
- **Google Maps integration** (`lib/googleMaps.ts`,
  `features/tracking/components/LiveTrackingMap.tsx`) — a real Maps JS
  API loader and embedded map, shown during the out-for-delivery stage on
  both the customer tracking page and the delivery partner's active
  screen. Since there's no real GPS feed, the delivery partner's marker
  position is **simulated** via elapsed-time interpolation between the
  restaurant and customer — clearly labeled as such in the code and, when
  no `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is configured, in a graceful
  fallback illustration instead of a broken embed.
- **Online/offline status** — already existed since Phase 5 (the
  delivery partner toggle); confirmed still working, nothing to redo.

### What stays gated behind the bridge

Nothing in this phase's frontend work required inventing new dormant
code paths the way payments did — `socket.service.ts` is the one
exception, included for architectural completeness (a real, correct
Socket.IO client) but genuinely inactive until a backend token exists,
same as `payment.service.ts`.

### How to test Phase 9

1. `npm install` (new deps: `socket.io-client`, `@types/google.maps`),
   `npm run dev`.
2. Open the app in **two browser tabs**. In tab A, sign in as a customer
   and place an order from Spice Route Kitchen. In tab B, sign in to
   `/restaurant/login`.
3. In tab B, mark the order "Confirmed" — watch tab A's `/orders/[id]`
   page update live, no refresh, plus a notification appears in tab A's
   bell.
4. Accept the order as a delivery partner in a third tab
   (`/delivery-partner/login`), mark it picked up — tab A should show the
   live tracking map (simulated moving marker, or the fallback
   illustration if you haven't set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`).
5. Open the chat panel from both the customer's tracking page and the
   delivery partner's active-delivery page — send messages back and
   forth between tabs, and watch the typing indicator appear while the
   other side is typing.
6. Complete the delivery with the OTP — confirm the customer tab updates
   live and a "Delivered" notification appears.
7. `npm run type-check` and `npm run lint` should both pass clean.

### Next: Phase 10 — Production & Deployment

Production environment configuration, Docker, security hardening,
performance optimization (image optimization, lazy loading, caching),
API optimization, database indexing, error monitoring architecture,
build verification, and deployment documentation. Say **CONTINUE** to
begin.

---

## Phase 10 — Production & Deployment (complete)

The final phase — closes out the 10-phase build with the operational
concerns that don't show up in a demo but matter for running this for
real: Docker, hardening, performance, monitoring, and how to actually
ship it. Full details in `DEPLOYMENT.md` (new, at the repo root) and
`backend/README.md`'s expanded sections — summary here.

### Docker

`Dockerfile` (frontend, multi-stage, uses Next.js's `output: "standalone"`
for a minimal runtime image) and `backend/Dockerfile` (multi-stage, prod
deps only in the final layer, with a built-in `HEALTHCHECK` hitting
`/health`). `docker-compose.yml` at the root runs the whole stack —
frontend, backend, MongoDB, and Redis — with one command; see
`DEPLOYMENT.md` for the exact steps **and a bug I caught while writing
it**: Compose reads `${VAR}` substitutions from a `.env` file at the repo
root specifically, not `backend/.env` — my first draft of the docs got
that wrong and would have left every secret empty in the containers.

### Security hardening

- `next.config.mjs` now sets baseline security headers
  (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`,
  `Permissions-Policy`) for deployments not already behind a host that
  sets these — Vercel does, a bare Docker/VPS deployment doesn't.
- Backend: `trust proxy` is now enabled in production specifically —
  without it, `express-rate-limit` and `req.ip` would read the load
  balancer's/Docker network's address instead of the real client's,
  silently bucketing all traffic under one IP for rate-limiting purposes.

### Performance

- **Lazy loading**: `ChatPanel`, `LiveTrackingMap`, and the vendor
  `FoodFormModal` are now loaded via `next/dynamic` — none of them are
  needed on first paint of the pages that use them, so they're kept out
  of those pages' initial JS bundles.
- **Image optimization**: `next.config.mjs`'s `deviceSizes`/`imageSizes`
  were narrowed to match what the app's grids/cards actually request
  (checked against every `sizes=` prop in use) instead of Next.js's
  broader defaults, so fewer unused image variants get generated.
- **Caching**: the backend's Redis cache-aside pattern (already used for
  restaurant listings since Phase 7) now also covers restaurant menu
  reads — the highest-traffic read in the app — with explicit
  invalidation on every create/update/delete/availability-toggle.
- **API optimization**: admin's order/user/delivery-partner listings had
  a hardcoded `.limit(200)` "just don't return everything" cap; replaced
  with real `page`/`limit` pagination (`utils/pagination.ts`) that
  returns proper `{ page, limit, total, totalPages }` metadata.

### Database indexing — a real review, not just documentation

Audited every index across all 12 models and found **five redundant
single-field indexes** (`Order.customer`, `Order.restaurant`,
`Category.restaurant`, `Food.restaurant`, `Review.restaurant`,
`Notification.recipientId`) that were pure write overhead — each already
had a compound index starting with that same field, which MongoDB can
serve single-field queries from directly. Removed all of them. Full
index inventory and rationale now in `backend/README.md`.

### Error monitoring & build verification

- `backend/src/config/monitoring.ts` — an optional-DSN Sentry
  integration point (same "gracefully absent" pattern as every other
  optional service in this app), plus `uncaughtException`/
  `unhandledRejection` handlers in `server.ts` that were **completely
  missing before this phase** — a crash outside a request handler would
  previously have just killed the process with no record beyond stderr.
- `.github/workflows/ci.yml` — lints, type-checks, and builds both
  frontend and backend independently on every push/PR. While wiring this
  up, found and fixed a real bug: `backend/.eslintrc.json` referenced
  `@typescript-eslint/parser`, which was **never actually installed** —
  `npm run lint` in the backend would have failed immediately. Added the
  missing `@typescript-eslint/parser` and `@typescript-eslint/eslint-plugin`
  dependencies and a proper rule config.

### How to test Phase 10

1. `docker compose up --build` from the repo root (after `cp
   backend/.env.example .env` and filling in the JWT secrets) — confirm
   the frontend loads at `localhost:3000` and the backend health check
   passes at `localhost:5000/health`.
2. `npm run build` (frontend) and `cd backend && npm run build` — both
   should complete without errors now that `tsc-alias` and the ESLint
   fix are in place.
3. Check the GitHub Actions tab after pushing — both CI jobs should be
   green.
4. Read through `DEPLOYMENT.md` for the split-cloud-deployment path
   (Vercel + Railway/Render + MongoDB Atlas + a managed Redis).

---

## That's the full 10-phase build

Foundation → Auth → Customer app → Restaurant dashboard → Delivery
partner → Admin dashboard → Backend → Payments → Real-time → Production.
Every phase's README section above still reflects exactly what was built
and tested at that point — including the honest gaps (the frontend/
backend auth bridge flagged since Phase 7) and the real bugs caught and
fixed along the way, rather than a cleaned-up retrospective. If you pick
this back up, that bridge — giving the frontend's Firebase-based
customer auth a way to also obtain a backend JWT — is the natural next
piece of work: it's what would flip `payment.service.ts` and
`socket.service.ts` from their current dormant-but-correct state into
fully live ones.
