# Jennings Media

Premium real estate media platform: marketing site, online booking with live pricing and scheduling, Stripe payments, client dashboard with media delivery, and a full studio admin.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage, RLS) · Stripe Checkout · Resend · Render (GitHub auto-deploy)

**Run / deploy / roll back in plain English:** see [DEPLOY.md](DEPLOY.md).

---

## Contents

1. [Features](#features)
2. [Project structure](#project-structure)
3. [Local development](#local-development)
4. [Environment variables](#environment-variables)
5. [Supabase setup](#supabase-setup)
6. [Stripe setup](#stripe-setup)
7. [Email setup (Resend)](#email-setup-resend)
8. [Deployment & rollback (Render)](#deployment--rollback-render)
9. [Lead forms, endpoints & the weekly report](#lead-forms-endpoints--the-weekly-report)
10. [Testing](#testing)
11. [Architecture notes](#architecture-notes)
12. [Before launch checklist](#before-launch-checklist)

---


## Live deployment (Render + GitHub + Wix domain)

- **Site:** https://jennings-media.com (also https://jennings-media.onrender.com). `www` redirects to the root domain.
- **Hosting:** Render web service `jennings-media` (Node, Virginia, **Free** plan) built from `github.com/natejennings99-art/jennings-media` (`main`). It's connected through the GitHub app, so **every push to `main` deploys automatically**. Config lives in `render.yaml`.
- **Domain:** registered at Wix; DNS there: `A @ → 216.24.57.1` and `CNAME www → jennings-media.onrender.com`. Don't add other A records for the root or Wix will fight Render for the domain.
- **Environment (Render → jennings-media → Environment):** `NEXT_PUBLIC_SITE_URL=https://jennings-media.com`. Add Stripe / Resend / Supabase keys here (see "Getting paid & getting leads"), then the booking flow, dashboards and emails switch on automatically. Add `REPORT_KEY` to switch on `/api/stats`.
- **Rollback:** Render → jennings-media → Events → pick the last good deploy → *Rollback*. Details in [DEPLOY.md](DEPLOY.md).
- **Free plan note:** the instance sleeps after ~15 minutes without visitors; the next visit takes ~50 seconds. Upgrade to **Starter ($7/mo)** in Render → Settings → Instance Type to keep it always on (recommended once Google starts crawling and clients visit).

## Getting paid & getting leads (natejennings99@gmail.com)

Everything is wired to **natejennings99@gmail.com** (contact email, lead/booking/payment notifications, reply-to). It switches on as you add three free accounts — put the keys in `.env.local` (and in Render → jennings-media → Environment):

1. **Stripe (payments)** — create an account at stripe.com, add your bank under *Settings → Payouts*, then copy the keys from *Developers → API keys*: `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`. Add a webhook (*Developers → Webhooks*) pointing to `https://YOUR-DOMAIN/api/stripe/webhook` with events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`, `customer.subscription.deleted`, and set `STRIPE_WEBHOOK_SECRET`. Test first with the `sk_test_…` keys and card `4242 4242 4242 4242`.
   - `/book` — real estate shoots: pay in full, deposit or pay later.
   - `/plans` — monthly retainers (Stripe subscriptions) and fixed-price packages; prices live in `src/lib/content/plans.ts`. Turn on Stripe's customer portal (*Settings → Billing → Customer portal*), copy its login link into `NEXT_PUBLIC_STRIPE_PORTAL_URL`, and clients can upgrade, downgrade or cancel themselves.
   - `/pay` — any amount (invoices, deposits, retainers) for agency clients.
   - Stripe emails you on every successful payment and sends the customer a receipt.
2. **Resend (email)** — sign up at resend.com **with natejennings99@gmail.com**, create an API key and set `RESEND_API_KEY`. Lead, booking and payment notifications then reach your Gmail immediately. To also email clients (confirmations, auto-replies), verify your domain in Resend and set `EMAIL_FROM` (e.g. `Jennings Media <hello@yourdomain.com>`).
3. **Supabase (database, logins, dashboards)** — required for bookings, the client dashboard and the admin. Until it's connected every form (contact, `/join`, `/content-package`, the reel offers) still delivers leads by email (step 2) and writes each one to the server log as a `[lead] {...}` line (Render → Logs), so nothing is lost.

## SEO & Google visibility

Built in: per-page titles/descriptions and canonicals, Open Graph images, JSON-LD (Organization, Service, FAQ, VideoObject, OfferCatalog, ProfessionalService per city, breadcrumbs), `sitemap.xml` with images and videos, `robots.txt`, `llms.txt`, 8 service landing pages (`/services/[slug]`) and city pages (`/locations/washington-dc`, `/locations/tampa`).

At launch:
1. Set `NEXT_PUBLIC_SITE_URL` to the live domain (canonicals, sitemap and share images use it).
2. **Google Search Console** — add the domain, verify (DNS record at GoDaddy, or set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`), then submit `https://YOUR-DOMAIN/sitemap.xml`.
3. **Google Business Profile** — create/claim "Jennings Media" (service-area business: DC, Northern Virginia, Maryland, Tampa Bay), add the website, services and your best photos; ask happy clients for reviews.
4. Keep the Instagram link in Admin → Settings → Business so it stays in the schema's `sameAs`.

## Admin: managing the agency content (once Supabase is connected)

- **Work** — case studies: client, industry, year, headline, summary, metrics (`value | label` per line), challenge/strategy/execution/results, client quote, cover, hover video and gallery. Only add results and quotes you can back up.
- **Clients** — the "Trusted by" strip.
- **Settings → Website** — hero video, trust line, up to four homepage stats (toggle "placeholders" to hide them) and the showreel film.
- **Contact leads** — each inquiry shows what they need, services and budget.

## Agency site, brand & real work

The public site is the **Jennings Media** agency site (`/`, `/work`, `/services`, `/about`, `/insights`, `/contact`); booking, dashboards and admin still run the real estate media business (`/pricing`, `/book`).

- **Brand** — name, descriptor, emblem and Instagram live in `src/lib/brand.ts` (one place to rename).
- **Real work** — `src/lib/content/work.ts` holds the real case studies, client names, the vertical reels wall and showreel clips. Copy describes what was made only; add metrics, results and client quotes in Admin → Work when you have them.
- **Media** — web copies of our own footage/photos are in `public/media` (~60 MB, H.264, no audio except `film.mp4`). Originals stay on the Desktop. Before launch, consider moving video to a CDN (Mux, Cloudflare Stream or Supabase Storage) and pasting the URLs in Admin.
- **Stats** — the homepage numbers are conservative real figures in `src/lib/content/defaults.ts` (`marketing`); edit them there or in Admin → Settings → Website.
- **Stock footage** — `public/media/stock` holds free Mixkit clips (see `SOURCES.txt`) used only as ambient visuals (Industries, the ink background); never shown as our work.
- **Demo content** — the fictional sample brands are kept for demos only and hidden unless `SHOW_SAMPLE_CONTENT=true`.

## Features

**Public site** — cinematic homepage (Ken Burns hero, before/after edit slider, bento services grid, scroll-driven "how it works", filterable masonry portfolio with lightbox, testimonial marquees, FAQ), services + service detail pages, pricing with a live home-size slider, portfolio + project pages, about, contact, legal pages. SEO: metadata, canonical URLs, OpenGraph image, JSON-LD (`ProfessionalService`/LocalBusiness, `Service`, `FAQPage`, breadcrumbs), `sitemap.xml`, `robots.txt`.

**Booking app** (`/book`) — 7 steps with a live price summary and progress bar, saved automatically to the browser:
property → services → packages (automatic "this package saves you $X" recommendations) → context-aware add-ons → calendar with real availability (working hours, blocked dates, crew capacity, travel buffers, max shoots/day, daylight-only drone rules, sunset-timed twilight) → details → payment (pay in full / deposit / pay after shoot, promo & referral codes, tax, automatic travel fee from service zones) → confirmation (order number, emails, add-to-calendar).

**Client dashboard** (`/dashboard`) — overview, shoots with visual status tracker, property project pages (services, invoice, activity, media gallery with individual downloads, **download-all zip**, share links, branded + MLS-unbranded property website at `/p/[token]`), media downloads, invoices (printable, pay online), payments, properties, favorite services, referral program, account settings, support.

**Admin** (`/admin`) — KPIs & revenue chart, bookings (status workflow, reschedule, assign photographer, edit line items, discounts/fees, manual payments, Stripe payment links, refunds, notes, client messages, cancel, media upload & delivery), calendar (month/week/day, drag-and-drop), customer CRM, properties, orders, media, services, packages, pricing & add-ons, invoices, payments, discount codes, portfolio, testimonials, contact leads, settings (business, scheduling, payments & tax, notifications, referrals, integrations, service areas & travel zones, team, blocked dates).

**Notifications** — booking received/confirmed/reminder/shoot completed/media ready/payment received/invoice due/changed/cancelled + admin alerts, all logged in `notifications`. SMS channel (Twilio) is built in but dormant until configured.

---

## Project structure

```
supabase/
  migrations/            SQL schema, business functions, RLS, storage (apply in order)
  seed.sql               generated from src/lib/content/defaults.ts
scripts/db/              PGlite migration + RLS test harness, seed generator
tests/                   unit tests (pricing, scheduling, travel)
src/
  proxy.ts               session refresh + optimistic auth redirects (Next 16 "proxy")
  app/
    (marketing)/         public site: home, services, pricing, portfolio, about, contact, legal
    (auth)/              login (password / magic link / 6-digit code), forgot & update password
    auth/                callback, confirm (token hash), signout routes
    book/                booking wizard, server actions, confirmation
    dashboard/           client portal
    admin/               studio admin (+ actions.ts, resources.ts)
    p/[token]/           property website / share page
    api/                 contact / join / content-package (JSON lead endpoints), stats (weekly report),
                         booking availability & quote, Stripe webhook, cron, ICS, health
    sitemap.ts robots.ts manifest.ts opengraph-image.tsx icon.svg
  components/
    ui/ marketing/ motion/ booking/ dashboard/ admin/ seo/ analytics/
  lib/
    pricing/engine.ts          pure pricing, discounts, deposits, package recommendations
    scheduling/                availability engine, timezone math, sunset calculation
    geo/                       geocoding (Google or free U.S. Census), travel-fee zones
    booking/                   validation, discounts/referrals, creation, payments, checkout
    notifications/ email/      dispatcher, templates, Resend sender, Twilio SMS channel
    supabase/                  server / browser / public / service-role clients
    data/                      cached public data (with offline fallback) + customer queries
    content/                   default catalog & copy (edit freely)
    leads/                     shared lead pipeline: schemas, save-or-log fail-safe, email after response
```

---

## Local development

Requirements: **Node.js 20.9+** (22 or 24 LTS recommended).

```bash
npm install
cp .env.example .env.local     # fill in what you have — everything is optional locally
npm run dev                    # http://localhost:3000
```

Without Supabase keys the marketing site and the booking wizard still run on built-in default content (booking submission explains that the backend isn't connected). Emails are written to `.outbox/*.html` when `RESEND_API_KEY` is empty.

Useful scripts:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` | Generate route types + `tsc` |
| `npm run lint` | ESLint (Next + React Compiler rules) |
| `npm test` | Unit tests for pricing, scheduling, travel |
| `npm run db:verify` | Apply all migrations + seed in PGlite and run 57 RLS/business-logic checks |
| `npm run db:seed:generate` | Regenerate `supabase/seed.sql` from `src/lib/content/defaults.ts` |

---

## Environment variables

See [`.env.example`](.env.example). Summary:

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical URL (e.g. `https://jenningsmedia.com`) |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes | Publishable/anon key (`NEXT_PUBLIC_SUPABASE_ANON_KEY` also accepted) |
| `SUPABASE_SECRET_KEY` | yes | Service-role key — server only (`SUPABASE_SERVICE_ROLE_KEY` also accepted) |
| `ADMIN_BOOTSTRAP_EMAILS` | recommended | Verified emails auto-promoted to owner admin on first sign-in |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | for payments | Without them only "pay after shoot" is offered |
| `RESEND_API_KEY` / `EMAIL_FROM` | for email | Verified sending domain required by Resend |
| `ADMIN_NOTIFICATION_EMAILS` | recommended | Booking/lead alerts |
| `CRON_SECRET` | for reminders | Protects `/api/cron/reminders` |
| `REPORT_KEY` | for `/api/stats` | Long random string; callers send it as the `x-report-key` header. Without it the endpoint returns 503 |
| `GOOGLE_MAPS_API_KEY` | optional | More accurate geocoding for travel fees |
| `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GOOGLE_ADS_ID`, `NEXT_PUBLIC_GOOGLE_ADS_BOOKING_LABEL` | optional | Or set in Admin → Settings |
| `TWILIO_*` | optional | Enables SMS reminders |
| `SHOW_SAMPLE_CONTENT` | optional | `true` shows the fictional demo case studies/testimonials/clients (off everywhere by default) |
| `NEXT_PUBLIC_SHOWREEL_URL` | optional | Showreel film (YouTube/Vimeo link or .mp4); defaults to `/media/video/film.mp4` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | optional | Public contact email shown on the agency site |

Secrets never reach the browser: only `NEXT_PUBLIC_*` values are bundled, and all service-role / Stripe / Resend usage lives in `server-only` modules.

---

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com) and copy the URL, publishable key and secret key into `.env.local`.
2. Apply the database, in order — either with the CLI (`supabase link` then `supabase db push`) or by pasting each file into **SQL Editor**:
   1. `supabase/migrations/20260929000100_core_schema.sql`
   2. `supabase/migrations/20260929000200_functions.sql`
   3. `supabase/migrations/20260929000300_security.sql`
   4. `supabase/migrations/20260929000400_storage.sql`
   5. `supabase/migrations/20260929000500_agency.sql`
   6. `supabase/migrations/20261104000100_creator_applicants.sql` (the `/join` applicants table — needed by Admin → Creators and `/api/stats`)
   7. `supabase/migrations/20261114000100_creator_areas.sql` (adds "areas covered" to `/join` applicants; until it is applied the answer is written into the applicant's notes)
   8. `supabase/migrations/20261203000100_lead_attribution.sql` (adds "where this lead came from" to leads and applicants; until it is applied the same facts are written under the lead's message)
   9. `supabase/seed.sql` (catalog, packages, add-ons, settings, example service areas, real work, **sample** case studies/clients)
3. **Auth → URL Configuration:** set Site URL to your domain and add `http://localhost:3000/**` and `https://YOUR-DOMAIN/**` to Redirect URLs.
4. **Auth → Email templates** (recommended for cross-device magic links): change the Magic Link / Confirm signup link to
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/dashboard`
   and include `{{ .Token }}` so customers can also type the 6-digit code. Recovery template: `…&type=recovery&next=/update-password`.
   Configure a custom SMTP (e.g. Resend SMTP) for production-grade deliverability.
5. **Create your admin:** sign up at `/login` with an email listed in `ADMIN_BOOTSTRAP_EMAILS` (or run `select public.promote_to_admin('you@example.com');` in the SQL editor after signing up).
6. Open `/admin/settings` and fill in business details, timezone, working hours, service areas and notification emails.

Storage buckets (created by the migration): `deliveries` (private — client media, served via short-lived signed URLs) and `public-media` (portfolio, service images, hero video). Uploads go directly from the browser to Storage with signed upload URLs, so large files never pass through a serverless function. For videos over 50 MB raise the bucket/project upload limit (Supabase Pro) or add Vimeo/YouTube links as external media.

---

## Stripe setup

1. Copy the secret and publishable keys (test mode first).
2. Create a webhook endpoint → `https://YOUR-DOMAIN/api/stripe/webhook` with events:
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`. Put the signing secret in `STRIPE_WEBHOOK_SECRET`.
3. Local testing: `stripe listen --forward-to localhost:3000/api/stripe/webhook` and use card `4242 4242 4242 4242`.
4. Payment options (full / deposit % or $ / pay later) are configured in **Admin → Settings → Payments**. Checkout supports cards, Apple Pay, Google Pay and Link automatically.

The confirmation page also verifies the Checkout Session directly, so customers see "Paid" instantly even if the webhook is delayed; both paths are idempotent.

---

## Email setup (Resend)

1. Add and verify your sending domain in Resend; set `RESEND_API_KEY` and `EMAIL_FROM`.
2. Templates live in `src/lib/email/templates.ts` (plain TypeScript, inline-styled, escaped). Preview any template locally: leave `RESEND_API_KEY` empty and open the generated files in `.outbox/`.

---

## Deployment & rollback (Render)

The site is hosted on **Render** (web service `jennings-media`, config in `render.yaml`), built from GitHub `main`.

**Deploy:** push to `main`. Render builds (`npm ci --include=dev && npm run build`), starts `npm start`, waits for `/api/health` and then swaps traffic over. Watch progress in Render → jennings-media → Events / Logs.

**Roll back:** Render → jennings-media → **Events** → open the last good deploy → **Rollback to this deploy**. Then `git revert <bad-sha> && git push origin main` so the next push doesn't bring the bug back. Full steps in [DEPLOY.md](DEPLOY.md).

**Environment variables** are set in Render → Environment (never committed). Changing one redeploys.

**Database migrations** are not run by Render — apply new files in `supabase/migrations/` yourself (CLI `supabase db push`, or paste into the Supabase SQL editor). See [Supabase setup](#supabase-setup).

**Reminders cron:** `vercel.json` still describes the daily `/api/cron/reminders` schedule from the Vercel days; on Render use a Cron Job (or any scheduler) that calls `https://jennings-media.com/api/cron/reminders` with `Authorization: Bearer $CRON_SECRET`.

---

## Lead forms, endpoints & the weekly report

Every public form validates with zod, rate-limits by IP, **saves to Supabase, then emails natejennings99@gmail.com** after the response is sent. If the database insert fails or there is no database, the full submission is written to the server log as a `[lead] {...}` line; a failed or skipped email is logged as `[email] FAILED …`. The visitor always gets a success screen (plus a one-tap text/email hand-off when neither database nor email was available).

| Page | What it is | Stored in | Also available as JSON |
| --- | --- | --- | --- |
| `/contact` | Project inquiry | `contact_leads` (source `/contact`) | `POST /api/contact` |
| `/join` | Creator network application: portfolio link, gear, day rate, areas covered, availability | `creator_applicants` (status `applied`) | `POST /api/join` |
| `/content-package` | Monthly content package, "book a call" | `contact_leads` (source `/content-package`) | `POST /api/content-package` |
| `/book-a-call` and `/industries/*` | Free 15-minute call (name, phone, best time; business, email, topic and note optional) | `contact_leads` (source = the page the form was on, need `Free 15-minute call`) | `POST /api/book-a-call` |

A `GET` on any `/api/*` endpoint above returns a small `{ ok: true, fields: [...] }` description, so they can be used as uptime checks.

**`GET /api/stats`** (header `x-report-key: $REPORT_KEY`) returns counts for the last 7 days:

```json
{ "ok": true, "window_days": 7, "leads_this_week": 4, "contact_submissions_this_week": 2,
  "creator_applicants_by_stage": { "applied": 1, "contacted": 0, "trial_shoot": 0, "active": 0, "no": 0 } }
```

`leads_this_week` counts every `contact_leads` row (all forms); `contact_submissions_this_week` only those from `/contact`. Returns 401 for a bad key and 503 when `REPORT_KEY` or the database isn't configured.

Every "Book a free 15-minute call" link points at `BRAND.callHref` in `src/lib/brand.ts` (`/book-a-call`).

**Placeholders.** A content tier with no price (`price: null` in `src/lib/content/offers.ts`) shows `[PRICE]`, and an industry with no real shoot yet shows an `[ADD REAL PROJECT]` box, but only in `npm run dev` (or with `SHOW_PLACEHOLDERS=true`). On the live site a missing price reads "Quoted on your call" and empty project boxes are left out. Industry pages live in `src/lib/content/industries.ts`; examples there must be our own files in `public/media`.

Admin: contact leads under **Admin → Contact leads**; `/join` applicants under **Admin → Creators** (status dropdown applied → contacted → trial shoot → active / no).

---

## Testing

```bash
npm test            # pricing, package recommendations, add-on relevance, DST/timezones, sunset, availability, travel fees
npm run db:verify   # migrations + seed + RLS (anon / customer / admin isolation), slot reservation races, payments ledger, promo limits
npm run typecheck && npm run lint && npm run build
```

End-to-end with real services: set Stripe test keys, run `stripe listen`, book at `/book` choosing "Pay in full", complete Checkout, then verify the booking in `/admin/bookings`, upload media, mark delivered and download it from `/dashboard`.

---

## Architecture notes

- **Security model.** Every table has RLS. Anonymous users can read only published marketing content; customers can read only their own rows (via `current_customer_id()` / `owns_booking()` security-definer helpers that avoid policy recursion); admins get full access through `is_admin()`. Customer writes go through validated Server Actions; guest bookings, webhooks and cron use the service-role key on the server only. Private media is served with signed URLs after an ownership check. Server Actions have built-in origin checks; inputs are validated with zod and stripped of control characters; emails escape all interpolated values; security headers + CSP are set in `next.config.ts`.
- **Money** is always integer cents. The pricing engine (`lib/pricing/engine.ts`) is shared by the booking UI (instant previews) and the server (authoritative totals).
- **Scheduling** runs in the business timezone from settings. The server re-validates the chosen slot, and `reserve_appointment()` re-checks capacity inside a transaction-scoped advisory lock; a Postgres exclusion constraint prevents double-booking a photographer. Paid bookings hold the slot until Checkout completes; abandoned holds are released by the webhook, the cancel URL and the cron job.
- **Guest → account linking.** Customers can book without an account. When they sign in with a *verified* email, `claim_customer_profile()` attaches their existing bookings.
- **Multi-market ready.** No city is hard-coded: service areas (cities, ZIPs, radius, flat + per-mile fees, market label) and the business timezone are data.
- **Caching.** Marketing pages are statically generated with ISR (5 min) and refreshed instantly by admin edits (`updateTag`). If Supabase is unreachable they fall back to built-in defaults.

### Extending

The data model and module boundaries leave room for: a photographer mobile app (photographers + RLS policies already exist), automatic delivery pipelines / AI editing & virtual staging (media table + storage), MLS integrations, Google Calendar sync (`appointments.external_calendar_id`), QuickBooks/Zapier/CRM webhooks (booking_events + notifications tables are natural triggers), SMS (channel implemented), agent subscriptions, brokerage/team accounts, franchise markets (`service_areas.market`) and white-label property websites (`/p/[token]`).

---

## Before launch checklist

- [ ] Add real testimonials in Admin → Testimonials (the fictional samples were removed; sample case studies/clients remain flagged `is_sample` and hidden unless `SHOW_SAMPLE_CONTENT=true`).
- [ ] Replace placeholder photography (`src/lib/content/images.ts`, Unsplash) with your own, or upload via Admin.
- [ ] Set business email/phone/address, timezone, working hours and service areas in Admin → Settings (defaults assume Tampa Bay, FL).
- [ ] Review prices (Admin → Services / Packages / Pricing), tax rate and deposit rules.
- [ ] Have the Terms and Privacy pages reviewed by an attorney.
- [ ] Verify claims in copy (e.g. "FAA Part 107 licensed", turnaround times) match your operation — `src/lib/content/site.ts`.
- [ ] Configure Resend domain, Stripe live keys + webhook, Supabase SMTP and email templates.
