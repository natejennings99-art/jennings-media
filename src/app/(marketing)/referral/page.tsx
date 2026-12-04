import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { REFERRAL as R } from "@/lib/content/bundles";
import { showPlaceholders } from "@/lib/content/offers";
import { PageIntro } from "@/components/agency/page-intro";
import { OfferForm } from "@/components/agency/offer-form";
import { CheckList, FaqList, FormSection, JumpButton, LinkPills, Section, Steps } from "@/components/agency/landing-blocks";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/json-ld";

/**
 * /referral — a place to send a happy client who says "you should talk to my friend".
 * The thank-you for a referral is not decided yet: REFERRAL.reward is null, so the page
 * shows "[REWARD]" while you work on the site and says nothing about a reward on the live
 * site. Set the wording in lib/content/bundles.ts once it is decided.
 */
export const metadata: Metadata = {
  title: R.title,
  description: R.description,
  alternates: { canonical: R.path },
  openGraph: { title: R.title, description: R.description, url: R.path, images: [{ url: "/opengraph-image" }] },
};

export default function ReferralPage() {
  const reward = R.reward ?? (showPlaceholders() ? "[REWARD]: not decided yet. This line is hidden on the live site until a reward is set." : null);
  return (
    <>
      <JsonLd data={[faqSchema(R.faqs), breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Refer a business", path: R.path }])]} />
      <PageIntro
        label="Referrals"
        title={
          <>
            Know someone
            <br />
            <span className="text-accent-300">we should meet?</span>
          </>
        }
        aside={<JumpButton href="#form">Refer someone</JumpButton>}
      >
        Most of our work comes from people telling other people. If you know a business or an agent who needs photos, video or social content, send them our way. It takes a minute, and we look after the people you send.
        {reward && <span className="mt-4 block rounded-lg border border-accent-300/40 px-4 py-3 text-[15px] text-bone-50">Our thank-you: {reward}</span>}
      </PageIntro>

      <Section index="01" label="How it works" id="steps-title">
        <Steps steps={R.steps} />
      </Section>

      <Section index="02" label="Who to send" title="Who we can help." id="who-title">
        <CheckList items={R.who} className="grid max-w-4xl gap-x-10 gap-y-4 space-y-0 sm:grid-cols-2" />
      </Section>

      <FormSection id="form" index="03" label="Send a referral" title="Who should we call?" asideTitle="Easier by text?" asideBody={`Text their name and number to ${BRAND.phone} and say who you are.`}>
        <OfferForm offer="referral" />
      </FormSection>

      <Section index="04" label="Questions" id="faq-title">
        <FaqList faqs={R.faqs} />
      </Section>

      <LinkPills
        label="Show them our work"
        links={[
          { href: "/work", label: "Our work" },
          { href: "/real-estate", label: "Real estate media" },
          { href: "/industries", label: "Photo and video by industry" },
          { href: "/events", label: "Event coverage" },
        ]}
      />
    </>
  );
}
