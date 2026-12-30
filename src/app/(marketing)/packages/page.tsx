import type { Metadata } from "next";
import { DRAFT_PACKAGES, PACKAGES_PAGE_LIVE, packagePriceLabel } from "@/lib/content/packages-draft";
import { PageIntro } from "@/components/agency/page-intro";
import { CallForm } from "@/components/agency/call-form";
import { CheckList, FormSection, JumpButton, PlainTable, Section } from "@/components/agency/landing-blocks";
import { cn } from "@/lib/utils";

/**
 * /packages — three packages with [PRICE] placeholders. Hidden on purpose: noindex, not in
 * the sitemap and not linked from anywhere until prices are set. See packages-draft.ts for
 * the four steps to publish it.
 */
const PATH = "/packages";

export const metadata: Metadata = {
  title: "Photo & Video Packages",
  description: "Three photo and video packages for local businesses in Tampa Bay: one shoot, monthly content, or content plus posting.",
  alternates: { canonical: PATH },
  ...(PACKAGES_PAGE_LIVE ? {} : { robots: { index: false, follow: false } }),
};

export default function PackagesPage() {
  return (
    <>
      {!PACKAGES_PAGE_LIVE && (
        <p data-draft-banner className="gutter fixed inset-x-0 top-20 z-40 bg-accent-300 py-2 text-center text-[13px] font-semibold text-ink-950 sm:top-24">
          Draft page. Prices are not set. Hidden from Google and not linked from the site.
        </p>
      )}
      <PageIntro
        label="Packages · Tampa Bay"
        title={
          <>
            Three packages.
            <br />
            <span className="text-accent-300">Pick one.</span>
          </>
        }
        aside={<JumpButton href="#book">Book a call</JumpButton>}
      >
        Photos and short videos for restaurants, gyms, salons and local shops. Start with one shoot, or get new content every month.
      </PageIntro>

      <Section index="01" label="The packages" id="packages-title">
        <ul className="grid gap-6 lg:grid-cols-3">
          {DRAFT_PACKAGES.map((p) => (
            <li key={p.slug} className={cn("relative flex flex-col rounded-lg border p-7 sm:p-8", p.recommended ? "border-accent-300/60 bg-accent-300/[0.06]" : "border-white/10 bg-white/[0.02]")}>
              {p.recommended && <span className="label absolute -top-3 left-7 rounded-full bg-accent-300 px-3 py-1 text-ink-950">Our suggestion</span>}
              <h3 className="font-display text-[1.75rem] text-bone-50">{p.name}</h3>
              <p className="mt-2 min-h-12 text-[15px] leading-relaxed text-mist-400">{p.forWho}</p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-[clamp(2.25rem,4vw,3rem)] text-bone-50">{packagePriceLabel(p)}</span>
                <span className="label text-mist-500">/ {p.per}</span>
              </p>
              <CheckList items={p.includes} className="mt-7 flex-1 border-t border-white/10 pt-7 [&_li]:text-[15px]" />
            </li>
          ))}
        </ul>
      </Section>

      <Section index="02" label="Side by side" title="Compare the three." id="compare-title">
        <PlainTable
          head={["", ...DRAFT_PACKAGES.map((p) => p.name)]}
          minWidth={640}
          caption="Packages compared"
          rows={[
            ["Price", ...DRAFT_PACKAGES.map((p) => `${packagePriceLabel(p)} / ${p.per}`)],
            ["Shoots", "One", "One a month", "One a month"],
            ["Short videos", "Two", "Four a month", "Four a month"],
            ["We post for you", "No", "No", "Yes"],
            ["Monthly commitment", "No", "Month to month", "Month to month"],
          ]}
        />
      </Section>

      <FormSection index="03" label="Book a call" title="Not sure which one?" asideTitle="Quick call" asideBody="15 minutes. Tell us about your business and we will say which package fits, or if none does.">
        <CallForm page={PATH} />
      </FormSection>
    </>
  );
}
