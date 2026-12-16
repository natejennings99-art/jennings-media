# Jennings Media: settings still to do

Checked 2026-11-06 against the live site. <https://jennings-media.com/api/health>
reports:

```
supabase: false   supabaseAdmin: false   stripe: false   email: false
```

`/api/stats` returns 503, which means `REPORT_KEY` isn't set.

**Where every value goes:** Render → service **jennings-media** →
**Environment** → **+ Add Environment Variable**. Type the key exactly as
written, paste the value, and after the batch click **Save, rebuild, and
deploy**. Values that start with `NEXT_PUBLIC_` are built into the pages, so
they only take effect after that rebuild.

Never put keys or passwords in the code, a chat, an email or a text. They only
ever go into Render.

## FIX FIRST (found 2026-12-08): Jennings Media leads are not reaching you

The live site reports `"email":false` and `"supabase":false`. So every Jennings Media form
(contact, book a call, content package, creators) saves the lead **only in the Render log**,
where nobody looks. The visitor sees a "text or email Nate instead" button, but many won't use it.

**5-minute fix, no new account:** use the same Gmail app password Tampa Maids already uses.

1. Find the Gmail app password: Render → **tampa-maids-cleaning** → Environment → copy the
   value of `SMTP_PASS` (or make a new one at <https://myaccount.google.com/apppasswords>).
2. Render → **jennings-media** → Environment → add:

   | Key | Value |
   |---|---|
   | `SMTP_HOST` | `smtp.gmail.com` |
   | `SMTP_PORT` | `465` |
   | `SMTP_USER` | `natejennings99@gmail.com` |
   | `SMTP_PASS` | the app password (paste it, spaces are fine) |

3. **Save, rebuild, and deploy.** Check: <https://jennings-media.com/api/health> shows
   `"email":true`. Then send the /book-a-call form once with your own phone number. The
   email should land in your Gmail.
4. **Old leads:** Render → jennings-media → **Logs** → search `[lead]`. Every lead the site
   received so far is there, one line each. Answer them.

Resend (section 2) is still the better long-term choice, but this gets leads to you today.

## Status, most important first

| # | Setting | Live status | What's off without it |
|---|---|---|---|
| 1 | Supabase (+ the `creator_applicants` migration) | **Off** | Leads, /join applicants and bookings aren't saved, only logged. Admin is empty. `/api/stats` can't count anything. |
| 2 | Resend (email) | **Off** | No lead, booking or applicant email reaches you |
| 3 | Stripe | **Off** | Online payment is hidden; customers can only pay after the shoot |
| 4 | Google Search Console | **Not verified** (I can't see it from here, but the verification file is live) | Google isn't sent the sitemap, and you can't see search data |
| 5 | `NEXT_PUBLIC_SITE_URL` | **Set**: canonical links and the sitemap already use `https://jennings-media.com` | Nothing to do |
| 6 | `REPORT_KEY` (report link to Tampa Maids) | **Off** (`/api/stats` returns 503) | The Tampa Maids Friday report has no creator numbers. See "Link the two sites" at the bottom. |

---

## 1. Supabase (database) and the creator_applicants migration

Because `supabase` is false, the database isn't connected at all. Either the
project was never created, or its keys never went into Render. Work out which
case you're in first:

- Go to <https://supabase.com/dashboard/projects>. If there's **no project** for
  Jennings Media, follow **A**.
- If there **is** a project, open it → **Table Editor**. If you see tables like
  `contact_leads` and `bookings` but **not** `creator_applicants`, follow **B**.
  If you see no tables at all, follow **A** from step 3.

### A. New project (about 20 minutes)

1. <https://supabase.com/dashboard/projects> → **New project**. Name it
   `jennings-media`, set a database password (store it in your password
   manager, not anywhere else), choose region **East US (North Virginia)**, and
   pick the **Free** plan. Click **Create new project** and wait about 2
   minutes.
2. Go to **Project Settings** (gear icon) → **API Keys**, and copy these into
   Render:

   | Render key | Where it is in Supabase |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → **Data API** → Project URL (`https://xxxx.supabase.co`) |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | API Keys → **Publishable key** (`sb_publishable_…`) |
   | `SUPABASE_SECRET_KEY` | API Keys → **Secret keys** → Reveal (`sb_secret_…`) |
   | `ADMIN_BOOTSTRAP_EMAILS` | `natejennings99@gmail.com` |

3. Apply the database. In the left sidebar click **SQL Editor** → **New
   query**. **Easiest (Nov 16):** open `supabase/ALL-IN-ONE.sql`, copy all of
   it, paste it once, and click **Run**. It is the migration files below joined in
   order and is safe to run twice. (Tested Nov 16 on a real Postgres engine:
   it runs clean, runs clean again, and builds exactly what the separate files build.
   Re-check any time with `node scripts/db/verify-all-in-one.mjs`.)

   Or file by file: for **each file below, in this order**: open it on GitHub
   (<https://github.com/natejennings99-art/jennings-media/tree/main/supabase>),
   click **Raw**, select all and copy, paste into the editor, and click
   **Run**. Wait for "Success. No rows returned" before starting the next
   file.
   1. `migrations/20260929000100_core_schema.sql`
   2. `migrations/20260929000200_functions.sql`
   3. `migrations/20260929000300_security.sql`
   4. `migrations/20260929000400_storage.sql`
   5. `migrations/20260929000500_agency.sql`
   6. `migrations/20261104000100_creator_applicants.sql`
   7. `migrations/20261114000100_creator_areas.sql`
   8. `migrations/20261203000100_lead_attribution.sql` (where each lead came from; already
      inside `ALL-IN-ONE.sql`, which is safe to run again on an existing database)
   9. `seed.sql`
4. **Authentication** → **URL Configuration**: set **Site URL** to
   `https://jennings-media.com`. Under **Redirect URLs** add
   `https://jennings-media.com/**` and `http://localhost:3000/**`.
5. In Render, click **Save, rebuild, and deploy**. Then sign in at
   <https://jennings-media.com/login> with natejennings99@gmail.com. Because
   that email is in `ADMIN_BOOTSTRAP_EMAILS`, it becomes the owner admin.

### B. Project exists, only the new table is missing (2 minutes)

1. Supabase → your project → **SQL Editor** → **New query**.
2. Open
   <https://github.com/natejennings99-art/jennings-media/blob/main/supabase/migrations/20261104000100_creator_applicants.sql>
   → **Raw**, select all and copy, paste into the editor, and click **Run**.
3. Expect "Success. No rows returned". **Run it once only.** A second run
   fails with `policy "Admins have full access" ... already exists`. That
   error is harmless and means it was already applied.
4. To check: open **Table Editor** and confirm `creator_applicants` is in the
   list. Or, from the repo on your Mac, run `npm run db:verify`.

(Alternative with the CLI: `npx supabase login`, then
`npx supabase link --project-ref <ref from the project URL>`, then
`npx supabase db push`. This applies every migration that's missing.)

## 2. Resend (email)

The domain's DNS is at **Wix** (its nameservers are `wixdns.net`), so the DNS
records go in Wix, not GoDaddy.

1. Sign up at <https://resend.com/signup>.
2. **Domains** → **Add Domain** → `jennings-media.com`, region **us-east-1**.
3. Resend shows 3 or 4 records (a TXT record for DKIM, plus an MX and a TXT
   record on `send` for SPF). Open Wix → **Domains** → `jennings-media.com` →
   **⋯** → **Manage DNS Records**. Add each record with **Host** and **Value**
   copied exactly from Resend, then save.
4. Back in Resend, click **Verify DNS Records**. It can take from a few
   minutes to a few hours.
5. Go to **API Keys** → **Create API Key**, name it `jennings-media render`,
   choose **Sending access**, and copy the key (`re_…`). Resend shows it once.
6. Add these in Render:

   | Key | Value |
   |---|---|
   | `RESEND_API_KEY` | the `re_…` key |
   | `EMAIL_FROM` | `Jennings Media <bookings@jennings-media.com>` |
   | `ADMIN_NOTIFICATION_EMAILS` | `natejennings99@gmail.com` |

7. **Check:** after the deploy, send the contact form once. The email should
   arrive, and `/api/health` should show `"email":true`.

## 3. Stripe (online payment)

1. Sign up at <https://dashboard.stripe.com/register>. If you already have a
   Stripe account for Tampa Maids, use the account switcher → **New account**
   to keep the two businesses apart.
2. **Developers** → **API keys** → copy **Publishable key** (`pk_live_…`) and
   **Secret key** → Reveal (`sk_live_…`). To test first, turn on **Test mode**
   and use the `pk_test_` / `sk_test_` keys.
3. **Developers** → **Webhooks** → **Add endpoint**:
   - Endpoint URL: `https://jennings-media.com/api/stripe/webhook`
   - Events: `checkout.session.completed`,
     `checkout.session.async_payment_succeeded`,
     `checkout.session.async_payment_failed`, `checkout.session.expired`,
     `customer.subscription.deleted`, `charge.refunded`
   - Save, then **Signing secret** → Reveal (`whsec_…`).
4. Add these in Render:

   | Key | Value |
   |---|---|
   | `STRIPE_SECRET_KEY` | `sk_…` |
   | `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_…` |
   | `STRIPE_WEBHOOK_SECRET` | `whsec_…` |

5. **Optional:** for the retainer self-service link, go to Stripe → **Settings**
   → **Billing** → **Customer portal** → **Activate**, copy the login link, and
   add it in Render as `NEXT_PUBLIC_STRIPE_PORTAL_URL`.

## 4. Google Search Console

The verification file is already live at
<https://jennings-media.com/google0a435e2cb66b5592.html>, so no DNS is needed.

1. Go to <https://search.google.com/search-console>, signed in as
   natejennings99@gmail.com.
2. Open the property dropdown (top left) → **+ Add property** → choose the
   **URL prefix** box (not "Domain") → `https://jennings-media.com/` →
   **Continue**.
3. Under **HTML file**, Google should show the same file name,
   `google0a435e2cb66b5592.html`. Click **Verify**. If it asks for a
   *different* file name, you're signed in to another Google account. Either
   switch accounts, or use the **HTML tag** method: copy the `content="…"` value
   into Render as `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, rebuild, then click
   Verify.
4. In the left menu, open **Sitemaps** → enter `sitemap.xml` → **Submit**.
5. Repeat steps 2–4 for `https://tampamaidscleaning.com/`, which serves the
   same verification file and is also unverified.

## 5. NEXT_PUBLIC_SITE_URL

Already set: the live canonical tags and sitemap use
`https://jennings-media.com`. If it's ever missing, the site falls back to the
`onrender.com` address in canonicals and share images. The value is
`https://jennings-media.com` (no trailing slash).

## Also optional

- `CRON_SECRET` plus a Render **Cron Job** that calls
  `https://jennings-media.com/api/cron/reminders` daily with
  `Authorization: Bearer <CRON_SECRET>`. This sends booking reminders and
  needs Supabase first.
- Analytics: `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_META_PIXEL_ID`. These can also
  be set in Admin → Settings → Integrations once Supabase is on.

---

## Link the two sites (Jennings Media numbers in the Tampa Maids Friday report)

A random 43-character key was generated on 2026-11-06 and saved in **your
Mac's Keychain**, not in any file, repo or chat. Its name is
`jennings-media-report-key`. The same key goes into **both** Render services.

**1. Copy the key.** Open Terminal and run this. It copies the key to the
clipboard without showing it:

```bash
security find-generic-password -s jennings-media-report-key -w | tr -d '\n' | pbcopy
```

(Or open the **Keychain Access** app, search `jennings-media-report-key`,
double-click it, tick **Show password**, and copy.)

**2. Jennings Media service.** Go to Render → **jennings-media** →
**Environment** → **+ Add Environment Variable**:

| Key | Value |
|---|---|
| `REPORT_KEY` | paste (⌘V) |

Click **Save, rebuild, and deploy**.

**3. Tampa Maids service.** Go to Render → **tampa-maids-cleaning** →
**Environment** → **+ Add Environment Variable** twice:

| Key | Value |
|---|---|
| `JM_STATS_URL` | `https://jennings-media.com/api/stats` |
| `JM_REPORT_KEY` | paste (⌘V), the same key |

Click **Save, rebuild, and deploy**.

**4. Check it.** After both deploys finish, run this in Terminal:

```bash
curl -s -H "x-report-key: $(security find-generic-password -s jennings-media-report-key -w)" https://jennings-media.com/api/stats
```

- `{"ok":true,...,"creator_applicants_by_stage":{...}}` means it's linked. The
  next Friday report includes creator applicants, and so does
  /admin → Overview → "This week's report" on Tampa Maids.
- `"Database not configured"` means the key works, but Supabase (step 1 above)
  isn't connected yet. The Friday report says the numbers "couldn't be read
  this week" until it is.
- `"Missing or invalid x-report-key"` means the two values don't match. Paste
  the key again.

If the key ever leaks, delete it in Keychain Access, generate a new one with
`python3 -c "import secrets;print(secrets.token_urlsafe(32))"`, save it the
same way, and paste it into both services again.

---

## Send website leads to your lead tracker (optional, added 2026-12-07)

Every client lead from this site (contact form, book a call, /start, content package) can
also be copied into your shared lead tracker on the Tampa Maids site (`/pipeline`), marked
as Jennings Media. Creator applications from /join are not copied.

It needs the Tampa Maids pipeline work (branch `claude/batch2-pipeline-19e40a`) to be live
and the same report key in both services (see "Link the two sites" above). Then add one
more value in Render → **jennings-media** → **Environment**:

| Key | Value |
|---|---|
| `PIPELINE_INBOUND_URL` | `https://tampamaidscleaning.com/api/pipeline/inbound` |

Click **Save, rebuild, and deploy**. Check: send the /book-a-call form once, then open
/pipeline on Tampa Maids. The lead should be there with business = Jennings Media.
If the copy fails, the lead is still saved and emailed here as before.
