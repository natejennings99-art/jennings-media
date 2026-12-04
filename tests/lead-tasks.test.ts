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
