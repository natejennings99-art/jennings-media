import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { INSTAGRAM_AUDIT as A } from "@/lib/content/bundles";
import { PageIntro } from "@/components/agency/page-intro";
import { OfferForm } from "@/components/agency/offer-form";
import { FaqList, FormSection, JumpButton, LinkPills, PlainTable, Section, Steps } from "@/components/agency/landing-blocks";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/json-ld";

/**
 * /instagram-audit — a free, low-effort first step for the people who find us on Instagram
 * (8,321 followers, 3 link taps in 30 days as of Dec 2026) and are not ready for a call.
 * The lead is saved with source "/instagram-audit" and need "Free 5-point Instagram audit".
 * No results are promised: the page says so in the questions.
 */
export const metadata: Metadata = {
  title: A.title.replace(" for Tampa Businesses", ""),
  description: A.description,
  alternates: { canonical: A.path },
  openGraph: { title: A.title, description: A.description, url: A.path, images: [{ url: "/opengraph-image" }] },
};

export default function InstagramAuditPage() {
  return (
    <>
      <JsonLd data={[faqSchema(A.faqs), breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Free Instagram audit", path: A.path }])]} />
      <PageIntro
        label="Free · For Tampa Bay businesses"
        title={
          <>
            Free 5-point
            <br />
            <span className="text-accent-300">Instagram audit.</span>
          </>
        }
        aside={<JumpButton href="#form">Get my audit</JumpButton>}
      >
        Send us your Instagram handle. Nate looks at your page the way a new customer does and sends back five plain notes: what is working, what is getting in the way, and the one thing to fix first.
      </PageIntro>

      <Section index="01" label="What we check" title="The five points." id="points-title">
        <PlainTable head={["Point", "What we look at"]} rows={A.points.map((p, i) => [`${i + 1}. ${p.title}`, p.body])} caption="The five points of the Instagram audit" />
      </Section>

      <Section index="02" label="How it works" id="steps-title">
        <Steps steps={A.steps} />
      </Section>

      <FormSection id="form" index="03" label="Request your audit" title="Where should we look?" asideTitle="Find us there" asideBody={<a href={BRAND.instagram} target="_blank" rel="noreferrer" className="text-bone-50 underline underline-offset-4 hover:text-accent-300">{BRAND.instagramHandle}</a>}>
        <OfferForm offer="instagram-audit" />
      </FormSection>

      <Section index="04" label="Questions" id="faq-title">
        <FaqList faqs={A.faqs} />
      </Section>

      <LinkPills
        label="Want us to make the content?"
        links={[
          { href: "/short-form-video-tampa", label: "Short-form video" },
          { href: "/content-package", label: "Monthly content package" },
          { href: "/services/social-media", label: "Social media management" },
          { href: BRAND.callHref, label: "Book a free call" },
        ]}
      />
    </>
  );
}
