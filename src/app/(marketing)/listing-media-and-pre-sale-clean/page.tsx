import type { Metadata } from "next";
import { getCatalog } from "@/lib/data/public";
import { startingPrice } from "@/lib/pricing/engine";
import { priceSummary } from "@/lib/pricing/summary";
import { formatMoney } from "@/lib/utils";
import { BUNDLE_PRICE, REALTOR_BUNDLE as B, RELATIONSHIP, TAMPA_MAIDS, range, usd } from "@/lib/content/bundles";
import { showPlaceholders, tierPriceLabel } from "@/lib/content/offers";
import { PageIntro } from "@/components/agency/page-intro";
import { OfferForm } from "@/components/agency/offer-form";
import { CheckList, FaqList, FormSection, JumpButton, LinkPills, PlainTable, Section, Steps, textLink } from "@/components/agency/landing-blocks";
import { TransitionLink } from "@/components/experience/transition";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/json-ld";

/**
 * /listing-media-and-pre-sale-clean — the agent bundle: Tampa Maids cleans, we shoot the
 * next day. Our prices come from the live catalog; Tampa Maids' flat move-out range is
 * their published one (lib/content/bundles.ts). The bundle price is not set ([PRICE]).
 * Nothing here says Tampa Maids is insured, bonded, licensed or background-checked.
 */
export const revalidate = 300;

export const metadata: Metadata = {
  title: B.title,
  description: B.description,
  alternates: { canonical: B.path },
  openGraph: { title: B.title, description: B.description, url: B.path, images: [{ url: "/media/photos/great-room.jpg" }] },
};

export default async function RealtorBundlePage() {
  const catalog = await getCatalog();
  const price = priceSummary(catalog);
  const ask = tierPriceLabel({ price: null }, showPlaceholders());
  return (
    <>
      <JsonLd data={[faqSchema(B.faqs), breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Real estate", path: "/real-estate" }, { name: "Listing media + pre-sale clean", path: B.path }])]} />
      <PageIntro
        label="For listing agents · Tampa Bay"
        title={
          <>
            Clean today.
            <br />
            <span className="text-accent-300">Shoot tomorrow.</span>
          </>
        }
        aside={<JumpButton href="#form">Ask about the bundle</JumpButton>}
      >
        {B.intro}
      </PageIntro>

      <Section index="01" label="How it works" id="steps-title">
        <Steps steps={B.steps} />
      </Section>

      <Section index="02" label="Prices" title="What each part costs." id="price-title">
        <PlainTable
          head={["Part", "Who does it", "Price"]}
          minWidth={640}
          caption="Bundle prices"
          rows={[
            ["Listing photos", "Jennings Media", price.photo ? `From ${formatMoney(price.photo)}, by home size` : "See the price list"],
            ...price.packages.map((p) => [`${p.name} package`, "Jennings Media", `From ${formatMoney(startingPrice(p))}`]),
            ["Pre-sale clean, empty home", TAMPA_MAIDS.name, `${range(TAMPA_MAIDS.moveOut)}, flat, by size and condition`],
            ["Pre-sale clean, lived-in home", TAMPA_MAIDS.name, `Quoted by ${TAMPA_MAIDS.short}`],
            ["Both together", "One call sets up both", BUNDLE_PRICE.realtor != null ? usd(BUNDLE_PRICE.realtor) : ask],
          ]}
        />
        <p className="mt-6 max-w-[66ch] text-[15px] leading-relaxed text-mist-400">
          {RELATIONSHIP}{" "}
          <TransitionLink href="/pricing" className={textLink}>
            See every media price
          </TransitionLink>
          . Cleaning prices are from{" "}
          <a href={TAMPA_MAIDS.url} target="_blank" rel="noreferrer" className={textLink}>
            tampamaidscleaning.com
          </a>
          .
        </p>
      </Section>

      <Section index="03" label="The clean" title="Which clean fits the home." id="clean-title">
        <CheckList items={B.cleanNotes} className="max-w-3xl" />
      </Section>

      <FormSection id="form" index="04" label="Ask about the bundle" title="Tell us about the listing." asideTitle="In a hurry?" asideBody="Text the address and your go-live date and we will work back from there.">
        <OfferForm offer="realtor-bundle" />
      </FormSection>

      <Section index="05" label="Questions" id="faq-title">
        <FaqList faqs={B.faqs} />
      </Section>

      <LinkPills
        label="Related"
        links={[
          { href: "/real-estate", label: "Real estate photo and video" },
          { href: "/how-to-prepare-home-for-real-estate-photos-tampa", label: "Photo prep checklist" },
          { href: "/free-listing-reel", label: "Free listing reel for agents" },
          { href: "/airbnb-photos-and-cleaning", label: "Hosts: photos + turnover cleaning" },
        ]}
      />
    </>
  );
}
