# Jennings Media site: progress

## Batch 4 (site) — 2026-12-07

Branch `claude/batch4-jm-site-f18e01`. Not merged, not deployed, nothing sent.

Checked each page in a browser at phone size (375×812): no sideways scrolling.
`npm run typecheck`, `npm run build` and `npm test` (47 tests) all pass.

| # | Task | Status | Where |
|---|---|---|---|
| 10 | One-page site: one offer, starter package, 3 work slots, contact form | **Done** | New page **/start**. Offer = Monthly Content Package ($1,500/mo). Starter = "Starter Shoot" (price not set, see below). 3 real samples from our own shoots. The shared call form, tested: the lead is saved with source `/start`. |
| 49 | Portfolio filters by industry | **Done** | **/work** now has an "Industry" row (Hospitality, Real Estate, Events & Sports, Consumer Brands, Fashion & Retail, Professional Services). Only industries with real projects show. Each filter is a real link (`/work?industry=…`) Google can follow. The old type filter (Social, Creative…) still works under it. |
| 50 | Pricing page with three packages | **Already there, linked up** | **/pricing** shows 3 real estate packages (Essential, Pro, Signature). **/plans** shows 3 monthly plans. **/services#packages** shows 3 packages for local businesses. Added a link from /pricing to the local business packages. |
| 51 | Case-study template | **Done** | Fill-in form: `docs/case-study-template.md`. The site part: add an entry to `src/lib/content/case-studies.ts` and the page **/case-studies/<name>** builds itself. Drafts only show on your computer, never on the live site. Preview: http://localhost:3100/case-studies/template |
| 52 | Booking link for a free 15-minute call | **Done (placeholder)** | No Calendly or Google booking page exists, so the button is built and waits for a link. It shows on /book-a-call and /start once `NEXT_PUBLIC_BOOKING_URL` is set in Render. Steps: `docs/booking-link.md`. Until then the live site hides it and the call-back form still works. |
| 53 | "Creators wanted" page with portfolio-link form | **Already there, small update** | **/join** already had the form with a required "Link to your work" field. Changed its label to "Creators wanted". **/creators** and **/creators-wanted** now send people to /join. |
| 54 | Creator agreement outline | **Done** | `docs/creator-agreement-outline.md` (rate, turnaround, footage ownership, and more, plus a one-page job sheet). For a lawyer to review. |
| 55 | Client proposal + service agreement outline | **Done** | Proposal template already existed: `docs/proposal.html` (open in a browser, type, print to PDF). New: `docs/service-agreement-outline.md`, for a lawyer to review. |

### Assumptions
- **/start is a new page, not a new home page.** The home page is big and works for real estate agents. /start is the short page to link from ads, DMs, emails and the Instagram bio. It's hidden from Google (noindex) so it doesn't compete with /content-package.
- **The one offer is the Monthly Content Package** ($1,500/mo, restaurants, gyms, salons, shops), the same one the outreach templates sell.
- **Starter Shoot price is NOT set.** It's `STARTER_SHOOT_PRICE = null` in `src/lib/content/plans.ts`. On your computer it shows **[PRICE]**; on the live site it says "Quoted on your call". Suggested: **$395** for one shoot (up to 2 hours, 15 edited photos, 1 short video). The same price also fills the "Single Shoot" box on /services#packages.
- The 3 sample-work slots use the real examples already on /content-package (Isaia reel, Groom Guy, 2 Silos). To swap one, change `CONTENT_PACKAGE_EXAMPLES` in `src/lib/content/content-package.ts`. Note: these were shot in the DC area.
- In the creator outline, the creator gets paid even if the client pays late. Marked for the lawyer to confirm.
- The service agreement offers "license vs. full ownership" as a lawyer choice. A license matches what /terms already says.

### Added after the batch (same day)
- **Leads go to your lead tracker.** Every client lead from this site can now also be copied into the Tampa Maids `/pipeline` tracker as a Jennings Media lead. It's off until `PIPELINE_INBOUND_URL` and `REPORT_KEY` are set in Render (steps at the end of `JM-SETUP.md`). If the tracker is down, nothing changes for the visitor. New test added (48 pass).
- **/join form tested** at phone size: test application saved, thank-you message shown.

- **Case studies show on /work.** Once a case study is published in `src/lib/content/case-studies.ts`, it gets a card in a "Case studies" section on /work (drafts show only on your computer, marked "Draft"). The section stays hidden while there are none.
- **Safety check for case studies.** `npm test` now fails if a published case study still has a blank like `[CLIENT NAME]` or `[e.g. …]`, has no image, or reuses another one's web address (49 tests pass).

### Not tested
- The /work "Case studies" section with a real entry (there are none yet).
- The copy to the real tracker (needs the Tampa Maids pipeline live and the key set).
- Real email delivery: on this computer, emails are saved to a local `.outbox` folder, not sent.

### Only Nate can do
1. Set the Starter Shoot price (or say "use $395") in `src/lib/content/plans.ts`.
2. Make a free 15-minute booking page (Google Calendar appointment schedule or Calendly) and put its link in Render as `NEXT_PUBLIC_BOOKING_URL`. Steps in `docs/booking-link.md`.
3. Send `docs/creator-agreement-outline.md` and `docs/service-agreement-outline.md` to a Florida lawyer. Don't use them before then.
4. After each job, fill in `docs/case-study-template.md` and get the client's OK in writing.
5. Look over /start, then merge this branch and deploy when you're happy.
6. Optional: to see Jennings Media leads in the Tampa Maids `/pipeline`, add `PIPELINE_INBOUND_URL` in Render (end of `JM-SETUP.md`). Needs the report key set first.
