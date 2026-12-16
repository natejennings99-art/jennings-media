import { test } from "node:test";
import assert from "node:assert/strict";
import { contactSchema, contentPackageSchema, callSchema, creatorSchema, fieldErrorsOf, looksLikeBot } from "@/lib/leads/schemas";
import { NEEDS, BUDGETS, INQUIRY_SERVICES } from "@/lib/content/agency";
import { countByStage, sinceDays } from "@/lib/leads/stats";

test("contact form accepts a real inquiry and normalises the email", () => {
  const r = contactSchema.safeParse({ name: "Ada Lovelace", email: "ADA@Example.com", need: NEEDS[0], budget: BUDGETS[0], services: [], message: "We open a second location in March." });
  assert.ok(r.success);
  assert.equal(r.data.email, "ada@example.com");
  assert.equal(r.data.company, null);
});

test("contact form reports per-field errors", () => {
  const r = contactSchema.safeParse({ name: "A", email: "nope", need: "?", budget: "?", services: [], message: "short" });
  assert.ok(!r.success);
  const errors = fieldErrorsOf(r.error);
  for (const k of ["name", "email", "need", "budget"]) assert.ok(errors[k], `expected an error for ${k}`);
  assert.ok(!errors.message, "a short message is fine");
});

test("contact form: budget and message are optional, real estate is a need, 'Not sure yet' is a budget", () => {
  const base = { name: "Ada Lovelace", email: "ada@example.com", need: NEEDS[0], services: [] };
  const noBudget = contactSchema.safeParse({ ...base, message: "Hi" });
  assert.ok(noBudget.success);
  assert.equal(noBudget.data.budget, undefined);
  assert.ok(contactSchema.safeParse({ ...base, budget: "", message: "" }).success, "empty budget radio and empty message pass");
  assert.ok(contactSchema.safeParse(base).success, "JSON posts may leave out budget and message");
  assert.equal(NEEDS[0], "Real estate photos / video");
  assert.ok(contactSchema.safeParse({ ...base, need: "Real estate photos / video" }).success);
  assert.equal(BUDGETS.at(-1), "Not sure yet");
  assert.ok(contactSchema.safeParse({ ...base, budget: "Not sure yet" }).success);
  assert.ok(!contactSchema.safeParse({ ...base, email: "" }).success, "email still required");
  assert.ok(!contactSchema.safeParse({ ...base, need: "" }).success, "need still required");
});

test("contact form: a small photo budget fits and the ads service can be picked", () => {
  const base = { name: "Ada Lovelace", email: "ada@example.com", need: NEEDS[0], services: [] };
  assert.equal(BUDGETS[0], "Under $500");
  assert.ok(contactSchema.safeParse({ ...base, budget: "Under $500" }).success, "a $175 photo buyer has a budget to pick");
  assert.ok(contactSchema.safeParse({ ...base, budget: "$500–$2,500" }).success);
  assert.ok(!contactSchema.safeParse({ ...base, budget: "Under $2,500" }).success, "the old overlapping range is gone");
  assert.ok(INQUIRY_SERVICES.includes("Meta & Google Ads"));
  const r = contactSchema.safeParse({ ...base, need: "Meta & Google Ads", services: ["Meta & Google Ads"], budget: "Under $500" });
  assert.ok(r.success);
  assert.deepEqual(r.data.services, ["Meta & Google Ads"]);
});

test("bot heuristics: honeypot or an instant submit", () => {
  assert.equal(looksLikeBot({ website: "http://spam" }), true);
  assert.equal(looksLikeBot({ startedAt: Date.now() - 500 }), true);
  assert.equal(looksLikeBot({ startedAt: Date.now() - 10_000 }), false);
  assert.equal(looksLikeBot({}), false);
});

test("/join requires a real portfolio URL and a numeric day rate", () => {
  const base = { name: "Sam Shooter", email: "sam@example.com", phone: "(813) 555-0100", discipline: "both", gear: "R5, 24-70", areas: "Tampa, St. Pete", day_rate: "650", availability: ["Weekends"], notes: "" };
  const ok = creatorSchema.safeParse({ ...base, portfolio_url: "instagram.com/samshoots" });
  assert.ok(ok.success);
  assert.equal(ok.data.portfolio_url, "https://instagram.com/samshoots");
  assert.equal(ok.data.day_rate, 650);
  assert.equal(ok.data.notes, null);
  assert.equal(ok.data.areas, "Tampa, St. Pete");

  const noAreas = creatorSchema.safeParse({ ...base, portfolio_url: "instagram.com/samshoots", areas: "" });
  assert.ok(!noAreas.success);
  assert.ok(fieldErrorsOf(noAreas.error).areas);

  const bad = creatorSchema.safeParse({ ...base, portfolio_url: "not a link", day_rate: "lots", discipline: "drone" });
  assert.ok(!bad.success);
  const errors = fieldErrorsOf(bad.error);
  assert.ok(errors.portfolio_url);
  assert.ok(errors.day_rate);
  assert.ok(errors.discipline);
});

test("/join rejects a short phone number", () => {
  const r = creatorSchema.safeParse({ name: "Sam", email: "sam@example.com", phone: "12345", discipline: "photo", portfolio_url: "https://sam.photo", day_rate: 400, availability: [] });
  assert.ok(!r.success);
  assert.ok(fieldErrorsOf(r.error).phone);
});

test("/content-package call request needs name, business, phone and a time", () => {
  const ok = contentPackageSchema.safeParse({ name: "Maria", business: "Maria's Kitchen", phone: "813-555-0100", best_time: "Morning", email: "" });
  assert.ok(ok.success);
  assert.equal(ok.data.email, null);
  const bad = contentPackageSchema.safeParse({ name: "", business: "", phone: "", best_time: "Whenever" });
  assert.ok(!bad.success);
  const errors = fieldErrorsOf(bad.error);
  for (const k of ["name", "business", "phone", "best_time"]) assert.ok(errors[k], `expected an error for ${k}`);
});

test("book a call needs only a name, a phone and a time", () => {
  const ok = callSchema.safeParse({ name: "Maria Lopez", phone: "813-555-0100", best_time: "Morning", business: "", email: "", topic: "", note: "" });
  assert.ok(ok.success);
  assert.equal(ok.data.business, null);
  assert.equal(ok.data.email, null);
  assert.equal(ok.data.topic, undefined);
  assert.equal(ok.data.page, "/book-a-call");

  const bad = callSchema.safeParse({ name: "", phone: "123", best_time: "Whenever", email: "nope" });
  assert.ok(!bad.success);
  const errors = fieldErrorsOf(bad.error);
  for (const k of ["name", "phone", "best_time", "email"]) assert.ok(errors[k], `expected an error for ${k}`);
});

test("book a call keeps the page it was sent from, but only pages that carry the form", () => {
  const base = { name: "Sam", phone: "(813) 555-0100", best_time: "Evening", topic: "Video" };
  const fromIndustry = callSchema.safeParse({ ...base, page: "/industries/gyms" });
  assert.ok(fromIndustry.success);
  assert.equal(fromIndustry.data.page, "/industries/gyms");
  assert.equal(fromIndustry.data.topic, "Video");
  const spoofed = callSchema.safeParse({ ...base, page: "https://evil.example/x" });
  assert.ok(spoofed.success);
  assert.equal(spoofed.data.page, "/book-a-call");
  assert.ok(!callSchema.safeParse({ ...base, topic: "Crypto" }).success);
});

test("/api/stats groups applicants by stage with zeros for empty stages", () => {
  const by = countByStage([{ status: "applied" }, { status: "applied" }, { status: "active" }, { status: "bogus" }]);
  assert.deepEqual(by, { applied: 2, contacted: 0, trial_shoot: 0, active: 1, no: 0 });
  assert.equal(sinceDays(7, Date.UTC(2026, 10, 8)), "2026-11-01T00:00:00.000Z");
});

test("lead tracker copy: sends the shared key and the fields the Tampa Maids tracker reads", async () => {
  const { copyLeadToTracker } = await import("@/lib/leads/pipeline");
  const lead = { name: "Test Cafe Owner", email: "", phone: "(813) 555-0123", company: "Test Cafe", need: "Free 15-minute call", message: "Best time: Morning", source_path: "/start" };
  let sent: { url: string; init: RequestInit } | null = null;
  const ok = await copyLeadToTracker(lead, "https://tm.example/api/pipeline/inbound", "k3y", (async (url: string, init: RequestInit) => {
    sent = { url, init };
    return new Response("{}", { status: 200 });
  }) as unknown as typeof fetch);
  assert.ok(ok);
  assert.ok(sent);
  const { url, init } = sent as { url: string; init: RequestInit };
  assert.equal(url, "https://tm.example/api/pipeline/inbound");
  assert.equal((init.headers as Record<string, string>)["x-report-key"], "k3y");
  assert.deepEqual(JSON.parse(String(init.body)), { name: "Test Cafe Owner", email: "", phone: "(813) 555-0123", company: "Test Cafe", type: "Free 15-minute call", source: "jennings-media.com/start", note: "Best time: Morning" });
  // A down tracker never throws into the form.
  const failed = await copyLeadToTracker(lead, "https://tm.example/x", "k3y", (async () => {
    throw new Error("offline");
  }) as unknown as typeof fetch);
  assert.equal(failed, false);
});
