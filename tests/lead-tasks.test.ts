import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { BRAND } from "@/lib/brand";

/** Tests for the December 2026 lead tasks (51 onward). Mostly source checks, like seo-pages.test.ts. */
const ROOT = process.cwd();
const src = (p: string) => readFileSync(join(ROOT, p), "utf8");
const has = (p: string) => existsSync(join(ROOT, p));

function allSources(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? allSources(p) : /\.tsx?$/.test(f) ? [p] : [];
  });
}
const FILES = allSources(join(ROOT, "src"));

/* ------------------------------------------------------------------ task 51 */

test("51: every form outside the admin shows the backup phone and email", () => {
  // Forms whose backup line is rendered by a parent instead of the form file itself.
  const coveredByParent: Record<string, string> = {
    "src/components/auth/login-form.tsx": "src/app/(auth)/layout.tsx",
    "src/app/(auth)/forgot-password/page.tsx": "src/app/(auth)/layout.tsx",
    "src/app/(auth)/update-password/page.tsx": "src/app/(auth)/layout.tsx",
  };
  const withForms = FILES.map((f) => f.slice(ROOT.length + 1)).filter((f) => !/\/admin\/|components\/ui\//.test(f) && /<form\b/.test(src(f)));
  assert.ok(withForms.length >= 10, "found the forms");
  for (const f of withForms) {
    // Everything in the signed-in client dashboard sits inside one shell that carries the line.
    const where = /(app|components)\/dashboard\//.test(f) ? "src/components/dashboard/shell.tsx" : (coveredByParent[f] ?? f);
    assert.match(src(where), /<FormBackup\b/, `${f} has no backup contact line`);
  }
  const backup = src("src/components/agency/form-backup.tsx");
  for (const needle of ["BRAND.phone", "BRAND.phoneHref", "BRAND.email"]) assert.ok(backup.includes(needle), needle);
  assert.match(BRAND.phoneHref, /^tel:\+1\d{10}$/);
  assert.match(BRAND.email, /@/);
  // The "could not be saved" hand-off also shows the number and the address in plain text.
  const handoff = src("src/components/agency/lead-handoff.tsx");
  assert.ok(handoff.includes("{BRAND.phone}") && handoff.includes("{BRAND.email}"));
});

/* ------------------------------------------------------------- tasks 52, 53 */

test("52-53: rewritten Google titles and descriptions fit, and say how to reach us", async () => {
  const { LOCATIONS } = await import("@/lib/content/seo");
  const SUFFIX = ` | ${BRAND.name}`;
  const priceLine = "Photos from $175 · packages from $250";
  for (const slug of ["tampa", "st-petersburg"]) {
    const l = LOCATIONS.find((x) => x.slug === slug)!;
    assert.ok((l.seoTitle + SUFFIX).length <= 60, `${slug} title is ${(l.seoTitle + SUFFIX).length}`);
    const d = l.description.replace("{price}", priceLine);
    assert.ok(d.length >= 110 && d.length <= 160, `${slug} description is ${d.length}`);
    assert.match(l.description, /call or text/i, slug);
    assert.match(l.description, /next morning/i, slug);
  }
  assert.equal(new Set(LOCATIONS.map((l) => l.seoTitle)).size, LOCATIONS.length, "city titles are unique");
  const events = src("src/app/(marketing)/events/page.tsx");
  assert.match(events, /title: "Tampa Event Photographer & Videographer"/);
  assert.match(events, /Call or text \$\{BRAND\.phone\}/);
  const about = src("src/app/(marketing)/about/page.tsx");
  assert.match(about, /title: "About Nate Jennings: Tampa Photo & Video"/);
  assert.ok(("About Nate Jennings: Tampa Photo & Video" + SUFFIX).length <= 60);
  assert.ok(("Tampa Event Photographer & Videographer" + SUFFIX).length <= 60);
});

/* ------------------------------------------------------------------ task 65 */

test("65: first touch keeps UTM tags, the outside site and the landing page, and nothing else", async () => {
  const { firstTouch, parseAttribution, leadSource, attrField } = await import("@/lib/leads/attribution");
  const a = firstTouch({ search: "?utm_source=instagram&utm_medium=social&utm_campaign=bio&fbclid=abc", pathname: "/links", host: "jennings-media.com" }, "https://l.instagram.com/?u=https%3A%2F%2Fjennings-media.com%2Flinks&e=secret");
  assert.deepEqual(a, { utm_source: "instagram", utm_medium: "social", utm_campaign: "bio", referrer: "l.instagram.com", landing_page: "/links" });
  assert.equal(leadSource(a), "instagram (social)");
  // Our own pages are not a referrer; no tags and no referrer reads as direct.
  const direct = firstTouch({ search: "", pathname: "/", host: "jennings-media.com" }, "https://www.jennings-media.com/work");
  assert.deepEqual(direct, { landing_page: "/" });
  assert.equal(leadSource(direct), "Direct or unknown");
  assert.equal(leadSource({ referrer: "www.google.com/search" }), "Google");
  assert.equal(leadSource({ referrer: "somesite.example/page" }), "somesite.example");
  // Hidden form fields round-trip, junk is dropped, long values are capped.
  const parsed = parseAttribution({ [attrField("utm_source")]: " google ", [attrField("landing_page")]: "https://evil.example/x", [attrField("referrer")]: "javascript:alert(1)", [attrField("utm_campaign")]: "x".repeat(500), name: "Ada" });
  assert.equal(parsed.utm_source, "google");
  assert.equal(parsed.landing_page, undefined);
  assert.equal(parsed.referrer, undefined);
  assert.equal(parsed.utm_campaign?.length, 120);
  assert.deepEqual(parseAttribution({ name: "Ada" }), {});
});

test("65: without the attribution column the same facts ride under the message and read back", async () => {
  const { withAttributionFooter, splitAttributionFooter, attributionOf } = await import("@/lib/leads/attribution");
  const a = { utm_source: "google", utm_medium: "cpc", referrer: "google.com", landing_page: "/events/brandon" };
  const stored = withAttributionFooter("Call request\nPhone: 813", a);
  const back = splitAttributionFooter(stored);
  assert.equal(back.message, "Call request\nPhone: 813");
  assert.deepEqual(back.attribution, a);
  assert.deepEqual(attributionOf({ message: stored }), a);
  assert.deepEqual(attributionOf({ attribution: { utm_source: "yelp" }, message: stored }), { utm_source: "yelp" });
  assert.equal(withAttributionFooter("Hi", {}), "Hi");
});

test("65: every lead form carries the hidden fields, the saver stores them and admin shows them", () => {
  for (const f of ["agency/call-form", "agency/content-package-form", "agency/inquiry-form", "agency/join-form", "agency/listing-reel-form", "agency/test-reel-form", "agency/offer-form", "booking/shoot-request-form"]) {
    assert.match(src(`src/components/${f}.tsx`), /<AttributionFields \/>/, f);
  }
  assert.match(src("src/app/layout.tsx"), /<AttributionCapture \/>/);
  assert.match(src("src/lib/leads/deliver.ts"), /withAttributionFooter\(record\.message, attribution\)/);
  assert.match(src("src/components/admin/leads-board.tsx"), /Where this lead came from/);
  const migration = src("supabase/migrations/20261203000100_lead_attribution.sql");
  assert.match(migration, /alter table public\.contact_leads\s+add column if not exists attribution jsonb/);
  assert.ok(src("supabase/ALL-IN-ONE.sql").includes("20261203000100_lead_attribution.sql"), "ALL-IN-ONE.sql was rebuilt");
});

/* ------------------------------------------------------------------ task 88 */

test("88: the weekly report is plain text tables by source and by form", async () => {
  const { buildReport, leadsFromLog, leadFromRow, textTable, NO_DATABASE_MESSAGE } = await import("@/lib/leads/report");
  const now = "2026-12-03T12:00:00.000Z";
  const log = [
    `x [lead] ${JSON.stringify({ at: "2026-12-02T10:00:00.000Z", source: "/free-listing-reel", attribution: { utm_source: "instagram", utm_medium: "social" } })}`,
    `x [lead] ${JSON.stringify({ at: "2026-12-01T10:00:00.000Z", source: "/book-a-call" })}`,
    `x [lead] ${JSON.stringify({ at: "2026-10-01T10:00:00.000Z", source: "/contact" })}`,
    "x [lead] {broken",
    "unrelated line",
  ].join("\n");
  const leads = [...leadsFromLog(log), leadFromRow({ created_at: "2026-12-02T09:00:00.000Z", source_path: "/book-a-call", message: "Hi\n\nWhere this lead came from\nCame from site: google.com" })];
  assert.equal(leads.length, 4);
  const report = buildReport(leads, { sinceIso: "2026-11-26T12:00:00.000Z", untilIso: now, days: 7, dataNote: "test" });
  assert.match(report, /Total leads: 3/);
  assert.match(report, /instagram \(social\)\s+1/);
  assert.match(report, /Google\s+1/);
  assert.match(report, /Direct or unknown\s+1/);
  assert.match(report, /\/book-a-call\s+2/);
  assert.doesNotMatch(report, /\/contact/);
  assert.doesNotMatch(report, /[█▇▆▅▄▃▂▁│┃■#*]/, "no bars or chart characters");
  assert.match(textTable("T", "Source", []), /\(none\)\s+0/);
  assert.match(NO_DATABASE_MESSAGE, /database is not connected/);
  const script = src("scripts/weekly-lead-report.ts");
  assert.match(script, /console\.log\(NO_DATABASE_MESSAGE\)/);
  assert.doesNotMatch(script, /process\.exit\([1-9]/, "never exits with an error code");
  assert.match(src("package.json"), /"report:leads"/);
});

/* ------------------------------------------------------------------ task 54 */

test("54: three event area pages, each with its own venues, event types, notes and questions", async () => {
  const { EVENT_AREA_PAGES } = await import("@/lib/content/event-areas");
  const { CALL_PAGES } = await import("@/lib/content/call");
  assert.deepEqual(EVENT_AREA_PAGES.map((a) => a.slug).sort(), ["brandon", "town-n-country", "westchase"]);
  const all = (pick: (a: (typeof EVENT_AREA_PAGES)[number]) => string[]) => EVENT_AREA_PAGES.flatMap(pick);
  const unique = (xs: string[], what: string) => assert.equal(new Set(xs).size, xs.length, `${what} repeat across pages`);
  unique(EVENT_AREA_PAGES.map((a) => a.seoTitle), "titles");
  unique(EVENT_AREA_PAGES.map((a) => a.description), "descriptions");
  unique(EVENT_AREA_PAGES.map((a) => a.intro), "intros");
  unique(all((a) => a.places.map((p) => p.name)), "venues");
  unique(all((a) => a.places.map((p) => p.plan)), "venue notes");
  unique(all((a) => a.eventTypes.map((t) => t.body)), "event type copy");
  unique(all((a) => a.notes), "planning notes");
  unique(all((a) => a.photos.map((p) => p.src)), "photos");
  unique(all((a) => a.faqs.filter((f) => !/cost/i.test(f.q)).map((f) => f.a)), "answers");
  for (const a of EVENT_AREA_PAGES) {
    assert.ok((a.seoTitle + ` | ${BRAND.name}`).length <= 60, `${a.slug} title`);
    assert.ok(a.description.length >= 110 && a.description.length <= 165, `${a.slug} description is ${a.description.length}`);
    assert.ok(a.places.length >= 4 && a.eventTypes.length >= 4 && a.faqs.length >= 4, a.slug);
    assert.ok(CALL_PAGES.includes(`/events/${a.slug}`), `${a.slug} carries the call form`);
    for (const p of a.photos) assert.ok(has(`public${p.src}`), `${p.src} is missing`);
    assert.match(a.photosCaption, /were not in/, `${a.slug} says the photos were shot elsewhere`);
    assert.doesNotMatch(JSON.stringify(a), /\$\d|\b\d+ ?% |five[- ]star|award-winning|#1/i, `${a.slug} has no prices or boasts`);
  }
  const page = src("src/app/(marketing)/events/[area]/page.tsx");
  assert.match(page, /They are not our clients/);
  assert.match(page, /alternates: \{ canonical: `\/events\/\$\{a\.slug\}` \}/);
  assert.match(src("src/app/sitemap.ts"), /EVENT_AREA_PAGES\.map/);
  assert.match(src("src/app/(marketing)/events/page.tsx"), /href=\{`\/events\/\$\{area\.slug\}`\}/, "the events hub links to each area page");
});

/* ----------------------------------------------------------------- task 83b */

test("83b: the DC page leads with reasons to book, its own work and DC-only links", async () => {
  const { LOCATIONS } = await import("@/lib/content/seo");
  const dc = LOCATIONS.find((l) => l.slug === "washington-dc")!;
  assert.ok((dc.seoTitle + ` | ${BRAND.name}`).length <= 60);
  assert.ok(dc.description.replace("{price}", "Photos from $175 · packages from $250").length <= 160);
  assert.ok((dc.highlights ?? []).length >= 5);
  assert.ok(dc.faqs.length >= 6);
  assert.ok(dc.work.length >= 3);
  assert.deepEqual((dc.links ?? []).map((l) => l.href), ["/work", "/events", "/book-a-call"]);
  assert.doesNotMatch(JSON.stringify(dc.links), /free-listing-reel/, "the Tampa-only reel offer is not pushed on DC");
  const page = src("src/app/(marketing)/locations/[city]/page.tsx");
  assert.ok(page.indexOf("{local.length > 0 && workSection}") < page.indexOf("loc-services-title"), "local work sits above the price list");
  assert.match(page, /l\.highlights\.map/);
});

/* ------------------------------------------------------------------ task 55 */

test("55: the Luxury Presence comparison stays honest and now tells a comparer what to do next", async () => {
  const { COMPARE_FAQ, COMPARE_ROWS, COMPARE_CHECKED, COMPARE_BOTH_STEPS } = await import("@/lib/content/compare");
  const page = src("src/app/(marketing)/luxury-presence-alternative/page.tsx");
  assert.match(page, /title: "Luxury Presence vs Jennings Media"/);
  assert.match(page, /\{COMPARE_SOURCE\}/, "names the source for their column");
  assert.match(page, /\{COMPARE_CHECKED\}/, "says when it was checked");
  assert.match(COMPARE_CHECKED, /^\w+ \d{1,2}, 20\d\d$/);
  for (const id of ["deliver-title", "both-title"]) assert.ok(page.includes(id), id);
  assert.match(page, /<BookCtaRow \/>/);
  assert.ok(COMPARE_FAQ.length >= 7 && COMPARE_ROWS.length >= 5 && COMPARE_BOTH_STEPS.length === 3);
  const everything = JSON.stringify([COMPARE_FAQ, COMPARE_ROWS, COMPARE_BOTH_STEPS]) + page;
  // No numbers, rankings or put-downs about them; no claim that clients own the copyright (see /terms).
  assert.doesNotMatch(everything, /own(s|ed)? (the files )?outright|cheaper than|better than|overpriced|rip-?off|\$\d[\d,]* (a|per) month/i);
  for (const r of COMPARE_ROWS) assert.doesNotMatch(r.lp, /\d/, `their column has no figures: ${r.label}`);
  assert.match(src("src/app/(marketing)/terms/page.tsx"), /license to use delivered media/, "the licence wording we point to exists");
});

/* ------------------------------------------------------------------ task 56 */

test("56: media buying and short-form video pages are their own pages, linked and in the sitemap", () => {
  const sitemap = src("src/app/sitemap.ts") + src("src/lib/content/site-pages.ts");
  const pages = { "/media-buying-tampa": /Media Buying in Tampa/, "/short-form-video-tampa": /Short-Form Video Content Creation in Tampa/ };
  for (const [path, title] of Object.entries(pages)) {
    const s = src(`src/app/(marketing)${path}/page.tsx`);
    assert.match(s, title, path);
    assert.match(s, new RegExp(`const PATH = "${path}"`));
    assert.match(s, /alternates: \{ canonical: PATH \}/);
    assert.match(s, /faqSchema\(FAQS\)/);
    assert.match(s, /<CallForm page=\{PATH\}/);
    assert.equal((s.match(/<PageIntro\b/g) ?? []).length, 1);
    assert.ok(sitemap.includes(`"${path}"`), `${path} in sitemap`);
    const linked = FILES.some((f) => !f.includes(`(marketing)${path}/`) && !f.endsWith("sitemap.ts") && src(f.slice(ROOT.length + 1)).includes(`href: "${path}"`));
    assert.ok(linked, `${path} has an internal link`);
    // No invented results: no percentages, multipliers or "x leads" claims.
    assert.doesNotMatch(s, /\d+(\.\d+)?%|\b\d+x\b|\b\d[\d,]* (leads|views|followers|clients)\b/i, `${path} quotes no results`);
    const title60 = /const TITLE = "([^"]+)"/.exec(s)![1];
    assert.ok((title60 + ` | ${BRAND.name}`).length <= 60, `${path} title is ${title60.length}`);
    const d = /const DESCRIPTION = "([^"]+)"/.exec(s)![1];
    assert.ok(d.length >= 110 && d.length <= 165, `${path} description is ${d.length}`);
  }
  // Prices on the media buying page come from plans.ts, never typed in.
  assert.doesNotMatch(src("src/app/(marketing)/media-buying-tampa/page.tsx"), /\$\d/);
});

/* ------------------------------------------------------- shared offer forms */

test("offer forms: one way to reach them is enough, and each offer asks its own question", async () => {
  const { offerSchema, fieldErrorsOf } = await import("@/lib/leads/schemas");
  const { LEAD_OFFERS } = await import("@/lib/content/lead-offers");
  const ok = offerSchema.safeParse({ offer: "instagram-audit", name: "Maria Lopez", email: "MARIA@example.com", detail: "@mariaskitchen" });
  assert.ok(ok.success);
  assert.equal(ok.data.email, "maria@example.com");
  assert.equal(ok.data.phone, null);
  assert.ok(offerSchema.safeParse({ offer: "airbnb-bundle", name: "Sam", phone: "(813) 555-0100", detail: "Treasure Island" }).success);
  const none = offerSchema.safeParse({ offer: "instagram-audit", name: "Maria", detail: "" });
  assert.ok(!none.success);
  const e = fieldErrorsOf(none.error);
  assert.ok(e.phone && e.detail);
  const ref = offerSchema.safeParse({ offer: "referral", name: "Sam", phone: "8135550100", detail: "Jo at Jo's Cafe" });
  assert.ok(!ref.success, "a referral needs a way to reach the referred person");
  assert.ok(fieldErrorsOf(ref.error).second);
  assert.ok(!offerSchema.safeParse({ offer: "crypto", name: "Sam", phone: "8135550100", detail: "x" }).success);
  const paths = Object.values(LEAD_OFFERS).map((o) => o.path);
  assert.equal(new Set(paths).size, paths.length);
  for (const o of Object.values(LEAD_OFFERS)) assert.ok(has(`src/app/(marketing)${o.path}/page.tsx`), `${o.path} has a page`);
});

/* ------------------------------------------------------ tasks 62, 80, 84, 85 */

test("62: the Instagram audit has five points, a short form and promises no results", async () => {
  const { INSTAGRAM_AUDIT } = await import("@/lib/content/bundles");
  assert.equal(INSTAGRAM_AUDIT.points.length, 5);
  const page = src("src/app/(marketing)/instagram-audit/page.tsx");
  assert.match(page, /<OfferForm offer="instagram-audit" \/>/);
  assert.match(JSON.stringify(INSTAGRAM_AUDIT.faqs), /cannot promise/);
  assert.doesNotMatch(JSON.stringify(INSTAGRAM_AUDIT), /\d+ ?%|\bdouble\b|guarantee/i);
});

test("80: the referral page has a form and no invented reward", async () => {
  const { REFERRAL } = await import("@/lib/content/bundles");
  assert.equal(REFERRAL.reward, null, "no reward until the owner sets one");
  const page = src("src/app/(marketing)/referral/page.tsx");
  assert.match(page, /<OfferForm offer="referral" \/>/);
  assert.match(page, /\[REWARD\]/);
  assert.doesNotMatch(JSON.stringify(REFERRAL), /\$\d/);
});

test("84-85: bundle pages use Tampa Maids' real prices, a [PRICE] bundle price and no forbidden claims", async () => {
  const { TAMPA_MAIDS, BUNDLE_PRICE, AIRBNB_BUNDLE, REALTOR_BUNDLE, RELATIONSHIP } = await import("@/lib/content/bundles");
  assert.deepEqual(BUNDLE_PRICE, { airbnb: null, realtor: null });
  // When the Tampa Maids price file is on this machine, the numbers must match it exactly.
  const file = "/Users/nathanieljennings/Cleaning Business/business.json";
  if (existsSync(file)) {
    const services = (JSON.parse(readFileSync(file, "utf8")) as { services: { id: string; price_min?: number; price_max?: number }[] }).services;
    const str = services.find((x) => x.id === "str")!;
    const move = services.find((x) => x.id === "move")!;
    assert.deepEqual(TAMPA_MAIDS.turnover, { min: str.price_min! / 100, max: str.price_max! / 100 });
    assert.deepEqual(TAMPA_MAIDS.moveOut, { min: move.price_min! / 100, max: move.price_max! / 100 });
  }
  const pages = { airbnb: src("src/app/(marketing)/airbnb-photos-and-cleaning/page.tsx"), realtor: src("src/app/(marketing)/listing-media-and-pre-sale-clean/page.tsx") };
  const content = src("src/lib/content/bundles.ts").replace(/\/\*\*[\s\S]*?\*\//g, "");
  for (const [k, page] of Object.entries(pages)) {
    assert.match(page, new RegExp(`<OfferForm offer="${k}-bundle" />`));
    assert.match(page, /tierPriceLabel\(\{ price: null \}/, `${k} shows [PRICE] until a bundle price is set`);
    assert.match(page, /\{RELATIONSHIP\}/, `${k} says who does and bills what`);
    assert.doesNotMatch(page.replace(/\/\*\*[\s\S]*?\*\//g, "") + content, /insured|bonded|licen[sc]ed|background[- ]check/i, `${k}: no insured/bonded/licensed/background-checked claim`);
    assert.doesNotMatch(page, /\$\d/, `${k}: no price typed into the page`);
  }
  assert.match(RELATIONSHIP, /separate company with the same owner/);
  assert.notEqual(AIRBNB_BUNDLE.intro, REALTOR_BUNDLE.intro);
});

/* ------------------------------------------------------------------ task 60 */

test("60: the homepage shows one Book a call button at the top on phones", () => {
  const header = src("src/components/marketing/site-header.tsx");
  const block = /\{pathname === "\/" && !open && \(([\s\S]*?)\)\}/.exec(header)?.[1] ?? "";
  assert.match(block, /data-home-call/, "homepage-only button");
  assert.match(block, /href=\{BRAND\.callHref\}/);
  assert.match(block, /Book a call/);
  assert.match(block, /md:hidden/, "phones only: bigger screens already have the nav button");
  assert.match(block, /\bh-12\b/, "48px tall, easy to tap");
  assert.equal((header.match(/data-home-call/g) ?? []).length, 1, "only one");
  // The menu button must not be pushed off a narrow screen.
  assert.match(header, /size-12 shrink-0 place-items-center/);
});

/* ------------------------------------------------------------------ task 61 */

test("61: every lead form tells a phone visitor what happened after they tap send", () => {
  const forms = ["agency/call-form", "agency/content-package-form", "agency/inquiry-form", "agency/join-form", "agency/listing-reel-form", "agency/test-reel-form", "agency/offer-form", "booking/shoot-request-form"];
  for (const f of forms) assert.match(src(`src/components/${f}.tsx`), /<FormFeedback state=\{state\}/, f);
  const fb = src("src/components/agency/form-feedback.tsx");
  assert.match(fb, /role="alert"/, "errors are listed next to the button");
  assert.match(fb, /\[aria-invalid="true"\]/, "jumps to the first field that needs fixing");
  assert.match(fb, /scrollIntoView/);
  assert.match(fb, /prefers-reduced-motion/);
  // A long email address must wrap inside a 375px screen.
  assert.match(src("src/components/agency/lead-handoff.tsx"), /break-all/);
});

/* ------------------------------------------------------------------ task 63 */

test("63: the packages page is a hidden draft with three packages and no invented prices", async () => {
  const { DRAFT_PACKAGES, PACKAGES_PAGE_LIVE, packagePriceLabel } = await import("@/lib/content/packages-draft");
  assert.equal(DRAFT_PACKAGES.length, 3);
  assert.equal(new Set(DRAFT_PACKAGES.map((p) => p.slug)).size, 3);
  assert.equal(DRAFT_PACKAGES.filter((p) => p.recommended).length, 1);
  for (const p of DRAFT_PACKAGES) {
    assert.ok(p.includes.length >= 3, p.slug);
    if (!PACKAGES_PAGE_LIVE) assert.equal(p.price, null, `${p.slug}: no price until the owner sets one`);
  }
  assert.equal(packagePriceLabel({ price: null }), "[PRICE]");
  assert.equal(packagePriceLabel({ price: 1200 }), "$1,200");
  const page = src("src/app/(marketing)/packages/page.tsx");
  assert.match(page, /PACKAGES_PAGE_LIVE \? \{\} : \{ robots: \{ index: false, follow: false \} \}/);
  assert.doesNotMatch(page, /\$\d/, "no dollar amounts typed into the page");
  assert.match(page, /data-draft-banner/, "the page says it is a draft");
  if (!PACKAGES_PAGE_LIVE) {
    // Hidden: not in the sitemap, the all-pages list, the nav or any other page.
    assert.doesNotMatch(src("src/lib/content/site-pages.ts") + src("src/app/sitemap.ts") + src("src/lib/brand.ts"), /"\/packages"/);
    const linked = FILES.map((f) => f.slice(ROOT.length + 1)).filter((f) => !f.includes("(marketing)/packages/") && /href(=|: )"\/packages"/.test(src(f)));
    assert.deepEqual(linked, []);
  }
});

/* ------------------------------------------------------------------ task 66 */

test("66: /links has three big links for the Instagram bio and stays out of Google", () => {
  const page = src("src/app/(marketing)/links/page.tsx");
  const main = /const MAIN_LINKS = \[([\s\S]*?)\] as const/.exec(page)![1];
  assert.equal((main.match(/href:/g) ?? []).length, 3);
  assert.match(main, /BRAND\.callHref/);
  assert.match(main, /"\/pricing"/);
  assert.match(main, /"\/work"/);
  assert.match(page, /robots: \{ index: false, follow: true \}/);
  assert.match(page, /BRAND\.phoneHref/);
  assert.match(page, /utm_source=instagram&utm_medium=social&utm_campaign=bio/, "the bio URL to use is written down");
  assert.doesNotMatch(src("src/lib/content/site-pages.ts"), /"\/links"/);
  for (const href of [...page.matchAll(/href: "(\/[a-z-]+)"/g)].map((m) => m[1])) assert.ok(has(`src/app/(marketing)${href}/page.tsx`), `${href} exists`);
});

/* ------------------------------------------------------------------ task 57 */

test("57: one page list feeds both sitemaps, and every fixed page is linked from the all-pages page", () => {
  const sitemap = src("src/app/sitemap.ts");
  const html = src("src/app/(marketing)/site-map/page.tsx");
  assert.match(sitemap, /SITE_PAGES\.filter\(\(p\) => !p\.noindex\)\.map/);
  assert.match(html, /SITE_PAGES\.filter/);
  for (const list of ["AGENCY_SERVICES", "INDUSTRY_PAGES", "EVENT_AREA_PAGES", "LOCATIONS", "ARTICLES", "getPortfolio"]) {
    assert.ok(sitemap.includes(list), `sitemap.xml has ${list}`);
    assert.ok(html.includes(list), `/site-map has ${list}`);
  }
  assert.match(src("src/components/marketing/site-footer.tsx"), /href="\/site-map"/, "linked from the footer of every page");
});

test("57: every listed page exists, is listed once, and has a real link from another page", async () => {
  const { SITE_PAGES, SITE_GROUPS } = await import("@/lib/content/site-pages");
  assert.equal(new Set(SITE_PAGES.map((p) => p.path)).size, SITE_PAGES.length, "no page twice");
  const elsewhere = FILES.map((f) => f.slice(ROOT.length + 1)).filter((f) => !/site-pages\.ts$|sitemap\.ts$|site-map\/page\.tsx$/.test(f));
  for (const p of SITE_PAGES) {
    assert.ok(SITE_GROUPS.includes(p.group), p.path);
    if (p.path === "") continue;
    const file = has(`src/app/(marketing)${p.path}/page.tsx`) ? `src/app/(marketing)${p.path}/page.tsx` : `src/app${p.path}/page.tsx`;
    assert.ok(has(file), `${p.path} has a page`);
    // A page flagged noindex (kept for people, off sitemap.xml) must say so on the page too.
    if (p.noindex) assert.match(src(file), /index: false/, `${p.path} is noindex on the page`);
    else assert.doesNotMatch(src(file), /index: false/, `${p.path} is not noindex`);
    // Apart from the all-pages list, some other page (or shared menu) must link to it.
    const quoted = new RegExp(`(href=|href: |path: )"${p.path}"`);
    assert.ok(elsewhere.some((f) => f !== file && quoted.test(src(f))), `${p.path} has a link besides the all-pages list`);
  }
});

test("Dec 5: sitemap.xml has real lastmod dates and leaves noindex pages out", async () => {
  const { SITE_PAGES } = await import("@/lib/content/site-pages");
  const sitemap = src("src/app/sitemap.ts");
  assert.doesNotMatch(sitemap, /new Date\(\)/, "no 'modified right now' lastmod");
  assert.match(sitemap, /filter\(\(p\) => !p\.noindex\)/);
  for (const p of SITE_PAGES) assert.match(p.updated, /^20\d\d-\d\d-\d\d$/, `${p.path || "/"} has an updated date`);
  assert.ok(!SITE_PAGES.some((p) => p.path === "/test-reel"), "/test-reel is off the site list");
  assert.match(src("src/app/(marketing)/test-reel/page.tsx"), /robots: \{ index: false/);
});

test("Dec 29: no free offers. The three old offer pages redirect and nothing links to them", async () => {
  const cfg = src("next.config.ts");
  for (const p of ["free-listing-reel", "instagram-audit", "test-reel"]) assert.match(cfg, new RegExp(`source: "/${p}", destination: "/(pricing|book-a-call)"`), p);
  const { SITE_PAGES } = await import("@/lib/content/site-pages");
  for (const p of SITE_PAGES) assert.doesNotMatch(p.path + p.label, /free/i, p.path);
  for (const f of ["src/components/agency/hero.tsx", "src/components/marketing/site-footer.tsx", "src/components/marketing/site-header.tsx", "src/app/(marketing)/links/page.tsx", "src/app/(marketing)/real-estate/page.tsx", "src/app/llms.txt/route.ts"]) {
    assert.doesNotMatch(src(f), /free-listing-reel|instagram-audit|\/test-reel|first reel free|free call/i, f);
  }
});
