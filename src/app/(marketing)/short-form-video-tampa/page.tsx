import type { Metadata } from "next";
import { getCatalog } from "@/lib/data/public";
import { startingPrice } from "@/lib/pricing/engine";
import { formatMoney } from "@/lib/utils";
import { CONTENT_PACKAGE } from "@/lib/content/content-package";
import { PACKAGES, formatPlanPrice } from "@/lib/content/plans";
import type { Film } from "@/lib/content/real-estate";
import { PageIntro } from "@/components/agency/page-intro";
import { CallForm } from "@/components/agency/call-form";
import { ReelRail } from "@/components/agency/film-wall";
import { FaqList, FormSection, JumpButton, LinkPills, PlainTable, Section, Steps, textLink } from "@/components/agency/landing-blocks";
import { TransitionLink } from "@/components/experience/transition";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/json-ld";

/**
 * /short-form-video-tampa — for the search "short-form video content creation tampa".
 * /content-package sells one monthly package and /services/social-media sells account
 * management; this page is about the videos themselves: what short-form is, where each cut
 * goes, ideas by kind of business, what a shoot day is like and the real ways to buy it.
 *
 * Reels shown are our own client work from /public/media/video. No view counts or results.
 */
const PATH = "/short-form-video-tampa";
const TITLE = "Short-Form Video Content Creation in Tampa";
const DESCRIPTION = "Short vertical videos for Instagram Reels, TikTok and YouTube Shorts, filmed and edited in Tampa Bay. See real examples and prices. Book a free 15-minute call.";

export const revalidate = 300;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PATH, images: [{ url: "/media/video/isaia.jpg" }] },
};

/** Our own vertical work (files in /public/media/video). */
const EXAMPLES: Film[] = [
  { slug: "isaia", title: "Isaia", place: "Menswear store" },
  { slug: "polo", title: "The District Cup", place: "Event recap" },
  { slug: "pet-grand-hotel", title: "Pet Grand Hotel", place: "Promo" },
  { slug: "elevate", title: "Elevate Property Group", place: "Brand film" },
  { slug: "right-fit", title: "Summer Kick Off", place: "Right Fit Realty" },
];

const WHERE: [string, string, string][] = [
  ["Instagram Reels", "Reaching people near you who do not follow you yet", "Open on movement. Put the name of the place on screen early."],
  ["TikTok", "Showing personality: the team, the process, the behind-the-scenes", "Less polish is fine. A face and a voice help."],
  ["YouTube Shorts", "Being found later, by people searching", "A clear title that says what the video shows."],
  ["Facebook Reels", "Reaching an older local crowd and neighborhood groups", "Captions on screen, because many people watch with the sound off."],
  ["Paid ads", "Putting your best video in front of more of the right people", "One clear offer and one thing to do next."],
];

const IDEAS: [string, string][] = [
  ["Restaurant or bar", "A dish being plated. The first pour of the night. The room filling up. The chef saying what is new this week."],
  ["Gym or studio", "Thirty seconds of a class. A coach showing one move. A first-timer walking in and what happens next."],
  ["Salon or barbershop", "A before and after. A stylist at work, sped up. The finished look in good light."],
  ["Realtor", "A walk through the best three rooms. The view from the back door. The street and what is nearby."],
  ["Shop", "A new arrival coming out of the box. How a product is used. The owner saying why they stock it."],
];

const DAY = [
  { title: "Plan", body: "A short call. We agree what to film and write a simple shot list so nothing is left to luck." },
  { title: "Film", body: "We come to you with a small crew. You keep working; we film around you." },
  { title: "Edit", body: "We cut each video for vertical screens and size it for each platform." },
  { title: "Deliver", body: "Finished videos arrive in a shared folder, sized and ready to post." },
];

const FAQS = [
  { q: "What counts as short-form video?", a: "A vertical video, shot for a phone screen, usually between 15 and 60 seconds. It is what you see on Instagram Reels, TikTok, YouTube Shorts and Facebook Reels." },
  { q: "How many videos do we get from one shoot?", a: `With the ${CONTENT_PACKAGE.name}, one shoot a month gives you four short vertical videos plus a set of edited photos.` },
  { q: "Do we have to be on camera?", a: "No. Plenty of good videos show the work, the food or the space with no one talking. If someone on your team is happy on camera, it usually helps, and we will coach them through it." },
  { q: "Do you post the videos for us?", a: "The videos arrive ready to post and you post them. If you want someone to run the accounts as well, that is our social media management service." },
  { q: "Can the same videos run as ads?", a: "Yes. A video that does well on its own is often the best ad. We can cut an ad version and run it for you." },
  { q: "Where do you film?", a: "Across Tampa Bay, including Tampa, St. Petersburg and Clearwater, and in the Washington, DC area." },
] as const;

export default async function ShortFormVideoTampaPage() {
  const catalog = await getCatalog();
  const reel = catalog.services.find((s) => s.slug === "social-media-reel" && s.is_bookable);
  const brandFilm = PACKAGES.find((p) => p.slug === "brand-film");
  const ways: string[][] = [
    ["Local business, every month", `${CONTENT_PACKAGE.name}: one shoot a month, four short vertical videos and edited photos`, CONTENT_PACKAGE.priceLabel],
    ...(reel ? [["One listing", `${reel.name}: ${reel.tagline}`, `From ${formatMoney(startingPrice(reel))}`]] : []),
    ...(brandFilm ? [["One big story", `${brandFilm.name}: ${brandFilm.features.join(", ").toLowerCase()}`, `${formatPlanPrice(brandFilm)} one time`]] : []),
    ["Agents trying us out", "A free 30-second vertical reel of your next listing", "Free, one per agent"],
  ];

  return (
    <>
      <JsonLd data={[faqSchema(FAQS), breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: "Short-form video in Tampa", path: PATH }])]} />
      <PageIntro
        label="Short-form video · Tampa Bay"
        title={
          <>
            Short-form video,
            <br />
            <span className="text-accent-300">made in Tampa.</span>
          </>
        }
        aside={<JumpButton href="#book">Book a call</JumpButton>}
      >
        Short vertical videos for Instagram Reels, TikTok and YouTube Shorts. We come to your business, film it, edit it and hand you videos that are ready to post.
      </PageIntro>

      <section className="pb-24" aria-labelledby="examples-title">
        <div className="gutter">
          <Section index="01" label="Our work" title="Short videos we have made." id="examples-title" className="!px-0 !pb-10">
            <p className="max-w-[62ch] text-[16px] leading-relaxed text-mist-400">
              Real client work, filmed and edited by us.{" "}
              <TransitionLink href="/work" className={textLink}>
                See all our work
              </TransitionLink>
              .
            </p>
          </Section>
          <ReelRail films={EXAMPLES} />
        </div>
      </section>

      <Section index="02" label="Where it goes" title="One shoot, five places to use it." id="where-title">
        <PlainTable head={["Where", "Good for", "What works there"]} rows={WHERE} minWidth={680} caption="Where short-form video is used" />
      </Section>

      <Section index="03" label="Ideas" title="What to film, by kind of business." id="ideas-title">
        <PlainTable head={["If you run a", "Videos worth making"]} rows={IDEAS} caption="Short-form video ideas by business type" />
        <p className="mt-6 max-w-[62ch] text-[15px] leading-relaxed text-mist-400">
          Whatever you film, the opening matters most. We wrote about that in{" "}
          <TransitionLink href="/insights/the-first-three-seconds" className={textLink}>
            The first three seconds
          </TransitionLink>
          .
        </p>
      </Section>

      <Section index="04" label="How it works" title="What a shoot looks like." id="day-title">
        <Steps steps={DAY} />
      </Section>

      <Section index="05" label="Prices" title="Four ways to get short-form video." id="ways-title">
        <PlainTable head={["Best for", "What you get", "Price"]} rows={ways} minWidth={640} caption="Ways to buy short-form video" />
        <p className="mt-6 max-w-[62ch] text-[15px] leading-relaxed text-mist-400">
          <TransitionLink href="/content-package" className={textLink}>
            See the monthly content package
          </TransitionLink>
          {" · "}
          <TransitionLink href="/free-listing-reel" className={textLink}>
            Agents: get the free listing reel
          </TransitionLink>
          {" · "}
          <TransitionLink href="/pricing" className={textLink}>
            Real estate prices
          </TransitionLink>
        </p>
      </Section>

      <Section index="06" label="Questions" id="faq-title">
        <FaqList faqs={FAQS} />
      </Section>

      <FormSection index="07" label="Book a call" title="Tell us what you want to film." asideTitle="Where we film" asideBody="Tampa, St. Petersburg, Clearwater and nearby. Also the Washington, DC area.">
        <CallForm page={PATH} businessPlaceholder="Restaurant, gym, salon, shop…" />
      </FormSection>

      <LinkPills
        label="Related"
        links={[
          { href: "/industries/restaurants", label: "For restaurants" },
          { href: "/industries/gyms", label: "For gyms" },
          { href: "/industries/salons", label: "For salons" },
          { href: "/services/social-media", label: "Social media management" },
          { href: "/media-buying-tampa", label: "Run your videos as ads" },
        ]}
      />
    </>
  );
}
