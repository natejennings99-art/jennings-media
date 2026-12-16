import type { Metadata } from "next";
import { PACKAGES, RETAINERS, formatPlanPrice } from "@/lib/content/plans";
import { PageIntro } from "@/components/agency/page-intro";
import { CallForm } from "@/components/agency/call-form";
import { CheckList, FaqList, FormSection, JumpButton, LinkPills, PlainTable, Section, Steps, textLink } from "@/components/agency/landing-blocks";
import { TransitionLink } from "@/components/experience/transition";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/json-ld";

/**
 * /media-buying-tampa — Search Console shows people searching "media buying tampa" and
 * landing on nothing that uses those words. /services/paid-media sells the service; this
 * page explains media buying in plain words (what the terms mean, where the money goes,
 * what the first month looks like) for someone comparing buyers.
 *
 * No results, benchmarks or client numbers: we have none we can publish. Prices come from
 * plans.ts.
 */
const PATH = "/media-buying-tampa";
const TITLE = "Media Buying in Tampa: Meta & Google Ads";
const DESCRIPTION = "Media buying for Tampa Bay businesses: we plan, buy and manage your Meta, Google and YouTube ads, and make the ads too. Plain prices. Book a free 15-minute call.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PATH, images: [{ url: "/opengraph-image" }] },
};

const sprint = PACKAGES.find((p) => p.slug === "ad-launch-sprint");
const growth = RETAINERS.find((p) => p.slug === "growth");

const TERMS: [string, string][] = [
  ["Media buying", "Deciding where your ad money goes, placing the ads, and moving money toward what works."],
  ["Ad spend", "The money that pays for the ads themselves. You pay it straight to Meta or Google."],
  ["Management fee", "What you pay us to plan, build and look after the ads. It is separate from ad spend."],
  ["Impression", "One time your ad was shown to someone."],
  ["Click", "Someone tapped the ad and went to your page."],
  ["Lead", "Someone gave you a way to reach them: a call, a form, a booking."],
  ["Cost per lead", "Ad spend divided by leads. The number we watch every week."],
  ["Conversion tracking", "The setup that tells Meta and Google which clicks became leads, so they can find more people like them."],
  ["Retargeting", "Showing ads to people who already visited your site or watched your video."],
];

const CHANNELS: [string, string, string][] = [
  ["Meta (Facebook and Instagram)", "Getting seen by people near you who are not searching yet", "Short vertical video and photos of your real place, team and work"],
  ["Google Search", "People typing what you sell plus a place, such as a neighborhood or city", "A page that answers that exact search, and phone or form tracking"],
  ["Google Maps", "Showing up when someone looks for your kind of business nearby", "A complete Google Business Profile"],
  ["YouTube", "Longer attention for a service people think about before buying", "A video that makes its point in the first few seconds"],
];

const MONTH = [
  { title: "Week 1: measure", body: "We set up tracking and test it ourselves, so every call and form is counted before a dollar is spent." },
  { title: "Week 2: build", body: "We agree the offer and the area, write the ads and shoot or edit the creative." },
  { title: "Week 3: launch", body: "Ads go live with a small set of versions, so we can see which one people respond to." },
  { title: "Week 4: adjust", body: "We turn off what is not working, move money to what is, and send you the numbers in plain English." },
];

const NEED = ["A clear offer: what someone gets and what to do next", "The area you serve, such as a county or a radius around your shop", "Access to your website, or let us build a landing page", "A phone that gets answered, or a form someone checks every day"];

const FAQS = [
  { q: "What is the difference between media buying and running ads?", a: "They overlap. Media buying is the money side: which platforms, how much on each, which audiences, and when to move budget. Running ads also covers making the ads and the pages they lead to. We do both, so the people buying the space also make what goes in it." },
  { q: "Is there a minimum ad budget?", a: "We do not set one. We suggest a starting budget on the call, based on what you sell and the area you serve. Ad spend is paid directly to Meta and Google and is separate from our fee." },
  { q: "Can you promise a cost per lead?", a: "No, and be careful with anyone who does before your ads have run. The first month shows what a lead costs for your business. After that we report cost per lead every week and work to bring it down." },
  { q: "Do you buy TV, radio or billboards?", a: "No. We buy online ads: Meta, Google Search, Google Maps and YouTube." },
  { q: "Do you make the ads too?", a: "Yes. Our production team shoots and edits the videos and photos your ads run on, so the creative and the targeting are built together." },
  { q: "How will I know what is happening?", a: "You get a report in plain English: what was spent, how many leads came in, what each one cost and what we are changing next." },
  { q: "Do you only work with Tampa businesses?", a: "No. We work with local businesses around Tampa, St. Petersburg and Clearwater, and in the Washington, DC area." },
] as const;

export default function MediaBuyingTampaPage() {
  return (
    <>
      <JsonLd data={[faqSchema(FAQS), breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: "Media buying in Tampa", path: PATH }])]} />
      <PageIntro
        label="Media buying · Tampa Bay"
        title={
          <>
            Media buying
            <br />
            <span className="text-accent-300">in Tampa.</span>
          </>
        }
        aside={<JumpButton href="#book">Book a call</JumpButton>}
      >
        Media buying means deciding where your ad money goes and watching what it brings back. We plan, buy and manage ads on Meta, Google and YouTube for Tampa Bay businesses, and we make the ads too.
      </PageIntro>

      <Section index="01" label="Plain words" title="What the words mean." id="terms-title">
        <PlainTable head={["Term", "What it means"]} rows={TERMS} caption="Media buying terms in plain words" />
      </Section>

      <Section index="02" label="Where we buy" title="Where your ads can run." id="channels-title">
        <PlainTable head={["Channel", "Good for", "What it needs"]} rows={CHANNELS} minWidth={680} caption="Ad channels we buy" />
        <p className="mt-6 max-w-[62ch] text-[15px] leading-relaxed text-mist-400">
          Most local businesses do not need all four. We usually start with one or two and add more only when the first ones are paying for themselves.
        </p>
      </Section>

      <Section index="03" label="The money" title="Where the money goes." id="money-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-5 text-[17px] leading-relaxed text-mist-300 lg:col-span-6">
            <p>There are two separate bills, and you see both.</p>
            <p>
              <strong className="text-bone-50">Ad spend</strong> goes straight from your card to Meta and Google. We never mark it up, because it never passes through us.
            </p>
            <p>
              <strong className="text-bone-50">Our fee</strong> pays for the planning, the building, the creative and the weekly work.
            </p>
          </div>
          <div className="lg:col-span-6">
            <PlainTable
              head={["Option", "What it covers", "Price"]}
              minWidth={480}
              caption="Our prices for ad work"
              rows={[
                ...(sprint ? [[sprint.name, sprint.features.join(". ") + ".", `${formatPlanPrice(sprint)} one time`]] : []),
                ...(growth ? [[`${growth.name} plan`, "Ongoing Meta and Google Ads management, a lead funnel and landing page, plus everything in the Starter plan.", `${formatPlanPrice(growth)} a month`]] : []),
              ]}
            />
            <p className="mt-4 text-[14px] text-mist-500">
              Ad spend is extra and paid to the platforms.{" "}
              <TransitionLink href="/plans" className={textLink}>
                See every plan
              </TransitionLink>
              .
            </p>
          </div>
        </div>
      </Section>

      <Section index="04" label="The first month" title="What the first 30 days look like." id="month-title">
        <Steps steps={MONTH} />
      </Section>

      <Section index="05" label="Before we start" title="What we need from you." id="need-title">
        <CheckList items={NEED} className="max-w-2xl" />
        <p className="mt-8 max-w-[62ch] text-[15px] leading-relaxed text-mist-400">
          Want the longer version? Read{" "}
          <TransitionLink href="/insights/tampa-small-business-ads" className={textLink}>
            Meta and Google ads for Tampa businesses
          </TransitionLink>
          .
        </p>
      </Section>

      <Section index="06" label="Questions" id="faq-title">
        <FaqList faqs={FAQS} />
      </Section>

      <FormSection index="07" label="Book a call" title="Talk through your ad budget." asideTitle="No pressure" asideBody="15 minutes. We tell you where we would start and what it would cost. If ads are not the right move yet, we say so.">
        <CallForm page={PATH} businessPlaceholder="Your business" />
      </FormSection>

      <LinkPills
        label="Related"
        links={[
          { href: "/services/paid-media", label: "Meta & Google Ads service" },
          { href: "/services/lead-generation", label: "Lead generation" },
          { href: "/short-form-video-tampa", label: "Short-form video for your ads" },
          { href: "/plans", label: "Plans and prices" },
        ]}
      />
    </>
  );
}
