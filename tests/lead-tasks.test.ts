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
  for (const f of ["agency/call-form", "agency/content-package-form", "agency/inquiry-form", "agency/join-form", "agency/listing-reel-form", "agency/test-reel-form", "booking/shoot-request-form"]) {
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
