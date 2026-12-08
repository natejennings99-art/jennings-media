import type { Metadata } from "next";
import { ArrowUpRight, Check } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { CONTENT_PACKAGE } from "@/lib/content/content-package";
import { CONTENT_TIERS, PRICE_PLACEHOLDER, tierPriceLabel } from "@/lib/content/offers";
import { PageIntro } from "@/components/agency/page-intro";
import { SectionLabel } from "@/components/agency/section-label";
import { ContentPackageExamples } from "@/components/agency/content-package-examples";
import { CallForm } from "@/components/agency/call-form";
import { BookingLink } from "@/components/agency/booking-link";

/**
 * /start — the one-page site: one offer, one low-cost way to try us, three pieces of real work
 * and the call form. Made for links in ads, DMs, emails and the Instagram bio, so it has no
 * detours. Everything here comes from the shared content files:
 *   offer   → CONTENT_PACKAGE (content-package.ts; price in plans.ts)
 *   starter → the "single-shoot" tier (offers.ts; price STARTER_SHOOT_PRICE in plans.ts)
 *   work    → CONTENT_PACKAGE_EXAMPLES (content-package.ts): swap an entry to change a slot
 * Kept out of Google (noindex) because /content-package already covers the same offer for search.
 */
export const metadata: Metadata = {
  title: `Photos + Short Videos for Local Businesses, ${CONTENT_PACKAGE.priceLabel.replace("/month", "/mo")}`,
  description: `${CONTENT_PACKAGE.headline} ${CONTENT_PACKAGE.sub} Free 15-minute call.`,
  alternates: { canonical: "/start" },
  robots: { index: false, follow: true },
};

const starter = CONTENT_TIERS.find((t) => t.slug === "single-shoot")!;

export default function StartPage() {
  const [amount] = CONTENT_PACKAGE.priceLabel.split("/");
  const starterPrice = tierPriceLabel(starter);
  return (
    <>
      <PageIntro
        label="For restaurants, gyms, salons & shops · Tampa Bay"
        title={
          <>
            One shoot a month.
            <br />
            <span className="text-accent-300">A month of content.</span>
          </>
        }
        aside={
          <a href="#book" className="group inline-flex h-15 items-center gap-3 rounded-full bg-accent-300 pr-2 pl-7 text-[14px] font-semibold tracking-[0.04em] text-ink-950 uppercase transition-colors hover:bg-bone-50">
            Book a free call
            <span className="grid size-11 place-items-center rounded-full bg-ink-950 text-bone-50 transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="size-5" />
            </span>
          </a>
        }
      >
        We come to your business once a month, film and photograph it, and hand you edited photos plus four short videos ready for Instagram, TikTok and Facebook. You post. We repeat.
      </PageIntro>

      {/* 01 — the one offer, and the cheap way to try it first */}
      <section className="gutter grid gap-6 pb-24 md:grid-cols-2" aria-labelledby="offer-title">
        <h2 id="offer-title" className="sr-only">
          The offer
        </h2>
        <article className="flex flex-col rounded-3xl border border-accent-300/60 bg-white/[0.03] p-7 sm:p-10">
          <SectionLabel index="01" className="mb-6">
            The offer
          </SectionLabel>
          <h3 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] leading-tight text-bone-50">{CONTENT_PACKAGE.name}</h3>
          <p className="mt-4 font-display text-[clamp(2.5rem,6vw,4rem)] leading-none text-bone-50">
            {amount}
            <span className="text-[0.4em] text-mist-400">/month</span>
          </p>
          <ul className="mt-8 space-y-3 border-t border-white/10 pt-8">
            {CONTENT_PACKAGE.includes.map((f) => (
              <li key={f} className="flex gap-3 text-[16px] leading-snug text-mist-200">
                <Check className="mt-1 size-4 shrink-0 text-accent-300" aria-hidden /> {f}
              </li>
            ))}
          </ul>
        </article>

        <article className="flex flex-col rounded-3xl border border-white/10 p-7 sm:p-10">
          <SectionLabel className="mb-6">Not ready for monthly?</SectionLabel>
          <h3 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] leading-tight text-bone-50">Starter Shoot</h3>
          <p className="mt-4 font-display text-[clamp(2.5rem,6vw,4rem)] leading-none text-bone-50" data-placeholder={starterPrice === PRICE_PLACEHOLDER ? "price" : undefined}>
            {starter.price == null && starterPrice !== PRICE_PLACEHOLDER ? <span className="text-[0.5em]">{starterPrice}</span> : starterPrice}
          </p>
          <p className="mt-4 text-[16px] leading-relaxed text-mist-300">{starter.tagline} Try us once. If you like the work, the monthly package picks up from there.</p>
          <ul className="mt-8 space-y-3 border-t border-white/10 pt-8">
            {starter.features.map((f) => (
              <li key={f} className="flex gap-3 text-[16px] leading-snug text-mist-200">
                <Check className="mt-1 size-4 shrink-0 text-accent-300" aria-hidden /> {f}
              </li>
            ))}
          </ul>
        </article>
      </section>

      {/* 02 — three slots of real work */}
      <section className="gutter pb-24" aria-labelledby="work-title">
        <SectionLabel index="02" className="mb-6">
          Our work
        </SectionLabel>
        <h2 id="work-title" className="mb-10 font-display text-[clamp(2rem,4vw,3.5rem)] text-bone-50">
          What a month looks like.
        </h2>
        <ContentPackageExamples />
        <p className="mt-5 text-[14px] leading-relaxed text-mist-500">Real shoots for local businesses. Yours will look like you.</p>
      </section>

      {/* 03 — contact */}
      <section id="book" className="gutter grid scroll-mt-28 gap-14 pb-32 lg:grid-cols-12" aria-labelledby="book-title">
        <div className="lg:col-span-7">
          <SectionLabel index="03" className="mb-6">
            Free 15-minute call
          </SectionLabel>
          <h2 id="book-title" className="mb-10 font-display text-[clamp(2rem,4vw,3.5rem)] text-bone-50">
            Tell us how to reach you.
          </h2>
          <CallForm page="/start" />
        </div>
        <aside className="space-y-10 lg:col-span-4 lg:col-start-9 lg:pt-36">
          <BookingLink />
          <div>
            <SectionLabel className="mb-4">Rather call or text?</SectionLabel>
            <a href={BRAND.phoneHref} className="text-lg text-bone-50 hover:text-accent-300">
              {BRAND.phone}
            </a>
            <p className="mt-1 text-[15px] text-mist-500">{BRAND.hours}</p>
          </div>
        </aside>
      </section>
    </>
  );
}
