import type { Metadata } from "next";
import Image from "next/image";
import { AIRBNB_BUNDLE as B, BUNDLE_PRICE, RELATIONSHIP, TAMPA_MAIDS, range, usd } from "@/lib/content/bundles";
import { showPlaceholders, tierPriceLabel } from "@/lib/content/offers";
import { PageIntro } from "@/components/agency/page-intro";
import { OfferForm } from "@/components/agency/offer-form";
import { CheckList, FaqList, FormSection, JumpButton, LinkPills, PlainTable, Section, Steps, textLink } from "@/components/agency/landing-blocks";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/json-ld";

/**
 * /airbnb-photos-and-cleaning — the host bundle: a Tampa Maids turnover clean, then our
 * photos the same day. Tampa Maids prices are their published ones (lib/content/bundles.ts);
 * the photo price and the bundle price are not set, so they show as [PRICE] in dev and
 * "Quoted on your call" on the live site. Nothing here says Tampa Maids is insured, bonded,
 * licensed or background-checked.
 */
export const metadata: Metadata = {
  title: B.title,
  description: B.description,
  alternates: { canonical: B.path },
  openGraph: { title: B.title, description: B.description, url: B.path, images: [{ url: "/media/photos/primary-suite.jpg" }] },
};

const PHOTOS = [
  { src: "/media/photos/primary-suite.jpg", alt: "Bedroom from a home we photographed for a sale listing" },
  { src: "/media/photos/spa-bath.jpg", alt: "Bathroom from a home we photographed for a sale listing" },
];

export default function AirbnbBundlePage() {
  const ask = tierPriceLabel({ price: null }, showPlaceholders());
  return (
    <>
      <JsonLd data={[faqSchema(B.faqs), breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Airbnb hosts", path: "/industries/airbnb-hosts" }, { name: "Photos + turnover cleaning", path: B.path }])]} />
      <PageIntro
        label="For Airbnb and Vrbo hosts · Tampa Bay"
        title={
          <>
            Clean it.
            <br />
            <span className="text-accent-300">Then shoot it.</span>
          </>
        }
        aside={<JumpButton href="#form">Ask about the bundle</JumpButton>}
      >
        {B.intro}
      </PageIntro>

      <Section index="01" label="How it works" id="steps-title">
        <Steps steps={B.steps} />
      </Section>

      <Section index="02" label="What you get" title="Two jobs, one day." id="gets-title">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h3 className="text-[20px] font-semibold text-bone-50">Photos, by Jennings Media</h3>
            <CheckList items={B.photoGets} className="mt-6" />
          </div>
          <div>
            <h3 className="text-[20px] font-semibold text-bone-50">Turnover clean, by {TAMPA_MAIDS.short}</h3>
            <CheckList items={B.cleanGets} className="mt-6" />
            <p className="mt-6 text-[14px] leading-relaxed text-mist-500">
              What a turnover includes is {TAMPA_MAIDS.short}&rsquo; own list, from{" "}
              <a href={TAMPA_MAIDS.url} target="_blank" rel="noreferrer" className={textLink}>
                tampamaidscleaning.com
              </a>
              . Turnover windows: {TAMPA_MAIDS.turnoverWindow}.
            </p>
          </div>
        </div>
      </Section>

      <Section index="03" label="Prices" title="What it costs." id="price-title">
        <PlainTable
          head={["Part", "Who does it", "Price"]}
          caption="Bundle prices"
          rows={[
            ["Turnover clean", TAMPA_MAIDS.name, `${range(TAMPA_MAIDS.turnover)} per turn, flat, by size`],
            ["Rental photos, video and drone", "Jennings Media", ask],
            ["Both together", "One call sets up both", BUNDLE_PRICE.airbnb != null ? usd(BUNDLE_PRICE.airbnb) : ask],
          ]}
        />
        <p className="mt-6 max-w-[66ch] text-[15px] leading-relaxed text-mist-400">{RELATIONSHIP}</p>
      </Section>

      <Section index="04" label="From our shoots" id="photos-title">
        <ul className="grid gap-4 sm:grid-cols-2">
          {PHOTOS.map((p) => (
            <li key={p.src} className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink-900">
              <Image src={p.src} alt={p.alt} fill sizes="(min-width:640px) 45vw, 100vw" className="object-cover" />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[14px] leading-relaxed text-mist-500">Rooms from homes we photographed for sale listings. We shoot rentals the same way.</p>
      </Section>

      <FormSection id="form" index="05" label="Ask about the bundle" title="Tell us about your rental." asideTitle="Just need one?" asideBody="Photos on their own, or cleaning on its own, are both fine. Say so in the note.">
        <OfferForm offer="airbnb-bundle" />
      </FormSection>

      <Section index="06" label="Questions" id="faq-title">
        <FaqList faqs={B.faqs} />
      </Section>

      <LinkPills
        label="Related"
        links={[
          { href: "/industries/airbnb-hosts", label: "Photos and video for Airbnb hosts" },
          { href: "/listing-media-and-pre-sale-clean", label: "Agents: listing media + pre-sale clean" },
          { href: "/real-estate", label: "Our home photography" },
        ]}
      />
    </>
  );
}
