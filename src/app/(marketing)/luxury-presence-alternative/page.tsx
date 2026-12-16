import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { getCatalog } from "@/lib/data/public";
import { startingPrice } from "@/lib/pricing/engine";
import { formatMoney } from "@/lib/utils";
import { BRAND } from "@/lib/brand";
import Image from "next/image";
import { COMPARE_BOTH_STEPS, COMPARE_CHECKED, COMPARE_FAQ, COMPARE_ROWS, COMPARE_SOURCE } from "@/lib/content/compare";
import { RE_PHOTOS } from "@/lib/content/photos";
import { priceSummary } from "@/lib/pricing/summary";
import { BookCtaRow } from "@/components/marketing/book-cta-row";
import { SectionLabel } from "@/components/agency/section-label";
import { FinalCta } from "@/components/agency/final-cta";
import { RE_BOOK_CTA } from "@/lib/content/real-estate-cta";
import { TransitionLink } from "@/components/experience/transition";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/json-ld";

export const revalidate = 300;

export const metadata: Metadata = {
  // Dec 2026: the searches are "luxury presence vs jennings media" (often misspelled), so the
  // title is exactly that comparison.
  title: "Luxury Presence vs Jennings Media",
  description:
    "Luxury Presence sells real estate websites and marketing software. Jennings Media shoots your listing: photos, video, drone. An honest side-by-side, with our prices.",
  alternates: { canonical: "/luxury-presence-alternative" },
};

export default async function LuxuryPresenceAlternativePage() {
  const catalog = await getCatalog();
  const cheapest = catalog.services?.length
    ? Math.min(...catalog.services.map((s) => startingPrice(s)).filter((n) => n > 0))
    : null;
  const price = priceSummary(catalog);
  const SHOW = ["photography", "cinematic-video", "social-media-reel", "drone-photography", "floor-plans", "twilight-photography"];
  const services = SHOW.map((slug) => catalog.services.find((x) => x.slug === slug && x.is_bookable)).filter((x) => x !== undefined);
  const photos = RE_PHOTOS.slice(0, 3);

  return (
    <>
      <JsonLd
        data={[
          faqSchema(COMPARE_FAQ),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Luxury Presence alternative", path: "/luxury-presence-alternative" },
          ]),
        ]}
      />

      <section className="gutter pt-32 pb-16">
        <SectionLabel index="01" className="mb-8">Honest comparison</SectionLabel>
        <h1 className="max-w-[20ch] font-display text-[clamp(2.5rem,6vw,5rem)] leading-[0.95]">
          Luxury Presence vs {BRAND.name}: <span className="text-accent-300">two different jobs.</span>
        </h1>
        <p className="mt-8 max-w-[62ch] text-[18px] leading-relaxed text-mist-300">
          People search for this comparison, so here is the straight answer rather
          than a feature table designed to make us win. <strong>Luxury Presence sells
          software</strong> — a website, a CRM, AI tools and managed advertising.{" "}
          <strong>{BRAND.name} is a production studio</strong> — we turn up at your
          listing and shoot it.
        </p>
        <p className="mt-5 max-w-[62ch] text-[18px] leading-relaxed text-mist-300">
          Those are different jobs. A lot of agents use a platform for their website
          and someone local for the photography, and that is a perfectly sensible
          way to do it.
        </p>
        <ul className="mt-10 grid max-w-4xl gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-3" aria-label="The short answer">
          {[
            ["Need a website and a CRM?", "That is a platform. Luxury Presence is one."],
            ["Need a listing shot this week?", `That is us. ${price.line || "Prices are published"}.`],
            ["Need both?", "Use both. Our files upload to any website."],
          ].map(([q, a]) => (
            <li key={q} className="bg-ink-950 p-6">
              <p className="text-[17px] font-semibold text-bone-50">{q}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-mist-300">{a}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <BookCtaRow />
        </div>
      </section>

      <section className="gutter py-16">
        <SectionLabel index="02" className="mb-8">Side by side</SectionLabel>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-mist-700/40">
                <th className="px-4 py-3.5 text-[13px] uppercase tracking-wide text-mist-400"> </th>
                <th className="px-4 py-3.5 text-[13px] uppercase tracking-wide text-mist-400">Luxury Presence</th>
                <th className="px-4 py-3.5 text-[13px] uppercase tracking-wide text-accent-300">{BRAND.name}</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((r) => (
                <tr key={r.label} className="border-b border-mist-700/20">
                  <td className="px-4 py-3.5 text-[15px] text-bone-50">{r.label}</td>
                  <td className="px-4 py-3.5 text-[14px] text-mist-300">{r.lp}</td>
                  <td className="px-4 py-3.5 text-[14px] text-bone-50">{r.jm}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 max-w-[62ch] text-[14px] leading-relaxed text-mist-400">
          Everything in the Luxury Presence column is what their own public site ({COMPARE_SOURCE}) said when we
          read it on {COMPARE_CHECKED}. We have not guessed at their pricing, and we have left out anything we could
          not find stated there. Products change, so check their site for the current picture.
        </p>
      </section>

      {services.length > 0 && (
        <section className="gutter py-16" aria-labelledby="deliver-title">
          <SectionLabel index="03" className="mb-8">What we deliver</SectionLabel>
          <h2 id="deliver-title" className="max-w-[24ch] font-display text-[clamp(2rem,4.5vw,3.5rem)] text-bone-50">
            What you get from {BRAND.name}, and what it costs.
          </h2>
          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left">
              <thead>
                <tr className="border-b border-mist-700/40">
                  <th scope="col" className="py-3.5 pr-4 text-[13px] tracking-wide text-mist-400 uppercase">Service</th>
                  <th scope="col" className="px-4 py-3.5 text-[13px] tracking-wide text-mist-400 uppercase">What it is</th>
                  <th scope="col" className="py-3.5 pl-4 text-[13px] tracking-wide text-mist-400 uppercase">Starts at</th>
                </tr>
              </thead>
              <tbody>
                {services.map((sv) => (
                  <tr key={sv.id} className="border-b border-mist-700/20 align-top">
                    <th scope="row" className="py-3.5 pr-4 text-[15px] font-semibold text-bone-50">{sv.name}</th>
                    <td className="px-4 py-3.5 text-[14px] leading-relaxed text-mist-300">{sv.tagline}</td>
                    <td className="py-3.5 pl-4 text-[15px] whitespace-nowrap text-bone-50">{formatMoney(startingPrice(sv))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 max-w-[62ch] text-[15px] leading-relaxed text-mist-300">
            Prices scale with home size. Photos are delivered the next morning; films and reels in about 48 hours.{" "}
            <TransitionLink href="/pricing" className="text-bone-50 underline underline-offset-4 hover:text-accent-300">See the full price list</TransitionLink>,{" "}
            <TransitionLink href="/real-estate" className="text-bone-50 underline underline-offset-4 hover:text-accent-300">see real estate work</TransitionLink> or{" "}
            <TransitionLink href="/free-listing-reel" className="text-bone-50 underline underline-offset-4 hover:text-accent-300">get your first listing reel free</TransitionLink>.
          </p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-3">
            {photos.map((ph) => (
              <li key={ph.src} className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink-900">
                <Image src={ph.src} alt={ph.alt} fill sizes="(min-width:640px) 30vw, 100vw" className="object-cover" />
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[14px] text-mist-500">Photos from our own listing shoots.</p>
        </section>
      )}

      <section className="gutter py-16" aria-labelledby="both-title">
        <SectionLabel index="04" className="mb-8">Using both</SectionLabel>
        <h2 id="both-title" className="max-w-[24ch] font-display text-[clamp(2rem,4.5vw,3.5rem)] text-bone-50">
          How agents use a platform and a local studio together.
        </h2>
        <ol className="mt-10 grid gap-8 border-t border-white/10 pt-10 sm:grid-cols-3">
          {COMPARE_BOTH_STEPS.map((st, i) => (
            <li key={st.title}>
              <p className="font-mono text-sm text-accent-300">0{i + 1}</p>
              <p className="mt-3 text-[18px] font-semibold tracking-tight text-bone-50">{st.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-mist-400">{st.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-[62ch] text-[14px] leading-relaxed text-mist-500">
          Delivered media comes with a license to market the property for the life of the listing.{" "}
          <TransitionLink href="/terms" className="underline underline-offset-4 hover:text-bone-50">Read the terms</TransitionLink>.
        </p>
      </section>

      <section className="gutter py-16">
        <SectionLabel index="05" className="mb-8">When to pick them</SectionLabel>
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="font-display text-[26px] text-bone-50">Choose a platform if…</h2>
            <ul className="mt-5 space-y-3 text-[16px] leading-relaxed text-mist-300">
              <li className="flex gap-3"><Minus className="mt-1 size-4 shrink-0 text-mist-500" />You need a branded website and a CRM, not a photographer.</li>
              <li className="flex gap-3"><Minus className="mt-1 size-4 shrink-0 text-mist-500" />You want advertising run for you on an ongoing retainer.</li>
              <li className="flex gap-3"><Minus className="mt-1 size-4 shrink-0 text-mist-500" />You are building a long-term brand presence rather than selling one listing.</li>
            </ul>
            <p className="mt-5 text-[15px] text-mist-400">
              If that is you, a platform is the right shape of thing and we would say so.
            </p>
          </div>
          <div>
            <h2 className="font-display text-[26px] text-accent-300">Choose us if…</h2>
            <ul className="mt-5 space-y-3 text-[16px] leading-relaxed text-mist-300">
              <li className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-accent-300" />You have a listing this week that needs photographing and filming.</li>
              <li className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-accent-300" />You want to see a price and book without sitting through a demo.</li>
              <li className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-accent-300" />You would rather not sign up to anything monthly.</li>
              <li className="flex gap-3"><Check className="mt-1 size-4 shrink-0 text-accent-300" />You want someone local who can be at the property.</li>
            </ul>
            {cheapest ? (
              <p className="mt-5 text-[15px] text-mist-300">
                Services start at <strong className="text-bone-50">{formatMoney(cheapest)}</strong>.{" "}
                <TransitionLink href="/pricing" className="underline underline-offset-4">See the full price list</TransitionLink>.
              </p>
            ) : (
              <p className="mt-5 text-[15px] text-mist-300">
                <TransitionLink href="/pricing" className="underline underline-offset-4">See the full price list</TransitionLink>.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="gutter py-16">
        <SectionLabel index="06" className="mb-8">Questions</SectionLabel>
        <div className="max-w-[72ch] space-y-6">
          {COMPARE_FAQ.map((f) => (
            <details key={f.q} className="border-b border-mist-700/30 pb-5">
              <summary className="cursor-pointer text-[18px] text-bone-50">{f.q}</summary>
              <p className="mt-3 text-[16px] leading-relaxed text-mist-300">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <FinalCta title="Got a listing to shoot?" kicker="No demo required." {...RE_BOOK_CTA} />
    </>
  );
}
