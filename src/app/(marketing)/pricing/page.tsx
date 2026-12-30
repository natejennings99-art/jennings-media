import type { Metadata } from "next";
import { ArrowRight, MapPin } from "lucide-react";
import { getCatalog, getServiceAreas, getSettings } from "@/lib/data/public";
import { addOnUnitPrice, sortTiers, startingPrice } from "@/lib/pricing/engine";
import { priceSummary } from "@/lib/pricing/summary";
import { env } from "@/lib/env";
import { formatMoney } from "@/lib/utils";
import { PageHero } from "@/components/marketing/page-hero";
import { PackageCards } from "@/components/marketing/package-cards";
import { Faq } from "@/components/marketing/faq";
import { FinalCta } from "@/components/agency/final-cta";
import { RE_BOOK_CTA } from "@/lib/content/real-estate-cta";
import { Accent, SectionHeading } from "@/components/ui/misc";
import { ServiceIcon } from "@/components/ui/icon";
import { buttonStyles } from "@/components/ui/button";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/json-ld";
import { FAQS } from "@/lib/content/site";
import { REQUEST_PAY_ANSWER, REQUEST_RESCHEDULE_ANSWER, RE_STEPS_REQUEST, bookingRequestMode } from "@/lib/content/real-estate";
import { TransitionLink } from "@/components/experience/transition";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { packageLine, line } = priceSummary(await getCatalog());
  return {
    title: "Real Estate Photography & Video Pricing",
    description: `Tampa Bay real estate media prices: ${packageLine || line}. Scales with home size; add-ons listed.`,
    alternates: { canonical: "/pricing" },
    openGraph: { url: "/pricing", images: [{ url: "/media/photos/craftsman-exterior.jpg" }] },
  };
}

const PRICING_FAQ = FAQS.filter((f) => /pay|fast|reschedule|weather|drone/i.test(f.q));
/** Request mode: no online payment or dashboard yet, so those two answers change. */
const PRICING_FAQ_REQUEST = PRICING_FAQ.map((f) => (/payment/i.test(f.q) ? { ...f, a: REQUEST_PAY_ANSWER } : /reschedule/i.test(f.q) ? { ...f, a: REQUEST_RESCHEDULE_ANSWER } : f));

export default async function PricingPage() {
  const [catalog, areas, settings] = await Promise.all([getCatalog(), getServiceAreas(), getSettings()]);
  const services = catalog.services.filter((s) => s.is_bookable);
  const servicesById = new Map(catalog.services.map((s) => [s.id, s]));
  const standaloneAddOns = catalog.addOns.filter((a) => !a.service_id);
  const pay = settings.payment_options;
  const price = priceSummary(catalog);
  // Same check as /book: without the booking database, booking is a short request, not online checkout.
  const requestMode = bookingRequestMode();
  const faq = requestMode ? PRICING_FAQ_REQUEST : PRICING_FAQ;
  const catalogLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${env.siteUrl}/pricing#service`,
    name: "Real estate photography, video & drone",
    serviceType: "Real estate media",
    url: `${env.siteUrl}/pricing`,
    provider: { "@id": `${env.siteUrl}/#organization` },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Real estate media packages and services",
      itemListElement: [
        ...price.packages.map((p) => ({ "@type": "Offer", name: `${p.name} package`, priceSpecification: { "@type": "PriceSpecification", minPrice: startingPrice(p) / 100, priceCurrency: "USD" }, url: `${env.siteUrl}/book?package=${p.slug}` })),
        ...services.map((s) => ({ "@type": "Offer", name: s.name, priceSpecification: { "@type": "PriceSpecification", minPrice: startingPrice(s) / 100, priceCurrency: "USD" }, url: `${env.siteUrl}/book?service=${s.slug}` })),
      ],
    },
  };

  return (
    <>
      <JsonLd data={[catalogLd, faqSchema(faq), breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Real estate", path: "/real-estate" }, { name: "Pricing", path: "/pricing" }])]} />
      <PageHero
        eyebrow="Real estate media"
        title={
          <>
            Pricing that&rsquo;s as <Accent>clear</Accent> as our photos.
          </>
        }
        description={`${price.packageLine ? `${price.packageLine}. ` : ""}Pick a package or build your own. Prices scale with home size, and your exact total — including any travel fee — is shown before you pay.`}
      />

      <section className="container-page pb-24">
        <PackageCards packages={catalog.packages} interactive />
      </section>

      <section className="container-page py-16 sm:py-24">
        <SectionHeading eyebrow="À la carte" title="Build your own order" description="Every service, individually priced by home size." className="mb-10" />
        <div className="surface overflow-hidden rounded-[28px]">
          <div className="hidden grid-cols-12 gap-4 border-b border-white/[0.07] px-7 py-4 text-[12px] tracking-[0.12em] text-mist-500 uppercase md:grid">
            <span className="col-span-5">Service</span>
            <span className="col-span-5">Pricing by size</span>
            <span className="col-span-2 text-right">From</span>
          </div>
          {services.map((s) => {
            const tiers = sortTiers(s.price_tiers);
            return (
              <div key={s.id} className="grid gap-3 border-b border-white/[0.05] px-6 py-5 last:border-0 md:grid-cols-12 md:items-center md:gap-4 md:px-7">
                <div className="flex items-center gap-3.5 md:col-span-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/[0.05] text-accent-200">
                    <ServiceIcon name={s.icon} className="size-4.5" />
                  </span>
                  <div>
                    <TransitionLink href={`/book?service=${s.slug}`} className="font-medium text-bone-50 hover:text-accent-100">
                      {s.name}
                    </TransitionLink>
                    <p className="line-clamp-1 text-[13px] text-mist-500">{s.tagline}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 md:col-span-5">
                  {tiers.length > 0 ? (
                    tiers.map((t, i) => (
                      <span key={i} className="rounded-full border border-white/10 px-2.5 py-1 text-[12px] text-mist-300">
                        {t.max_sqft ? `≤${(t.max_sqft / 1000).toFixed(1).replace(".0", "")}k` : `${((tiers[i - 1]?.max_sqft ?? 0) / 1000).toFixed(1).replace(".0", "")}k+`} sq ft · {formatMoney(t.price_cents)}
                      </span>
                    ))
                  ) : (
                    <span className="rounded-full border border-white/10 px-2.5 py-1 text-[12px] text-mist-300">
                      Flat rate · {formatMoney(startingPrice(s))}
                      {s.unit_label ? ` per ${s.unit_label}` : ""}
                    </span>
                  )}
                </div>
                <p className="text-lg font-medium tracking-[-0.02em] md:col-span-2 md:text-right">{formatMoney(startingPrice(s))}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="container-page py-16 sm:py-24">
        <SectionHeading eyebrow="Add-ons" title="Finishing touches" description={requestMode ? "Ask for any of these when you send the address." : "Offered at checkout based on what you book."} className="mb-10" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {catalog.addOns.map((a) => (
            <div key={a.id} className="surface rounded-[22px] p-5">
              <div className="flex items-center justify-between">
                <span className="grid size-9 place-items-center rounded-xl bg-white/[0.05] text-accent-200">
                  <ServiceIcon name={a.icon} className="size-4" />
                </span>
                <span className="text-[15px] font-medium">
                  {a.service_id ? "From " : "+"}
                  {formatMoney(a.service_id ? startingPrice(servicesById.get(a.service_id) ?? { base_price_cents: 0, price_tiers: [] }) : addOnUnitPrice(a, servicesById, null))}
                </span>
              </div>
              <p className="mt-4 font-medium text-bone-50">{a.name}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-mist-400">
                {a.description}
                {a.unit_label ? ` (per ${a.unit_label})` : ""}
              </p>
            </div>
          ))}
          <div className="surface rounded-[22px] p-5">
            <span className="grid size-9 place-items-center rounded-xl bg-white/[0.05] text-accent-200">
              <MapPin className="size-4" />
            </span>
            <p className="mt-4 font-medium text-bone-50">Travel fee</p>
            <p className="mt-1 text-[13px] leading-relaxed text-mist-400">
              {requestMode ? "Confirmed by text with your exact price." : "Calculated automatically from the property address."}{" "}
              {areas.filter((a) => a.travel_fee_cents === 0).length > 0 &&
                `No travel fee inside ${areas.filter((a) => a.travel_fee_cents === 0).map((a) => a.name).join(", ")}.`}
            </p>
          </div>
        </div>
        {standaloneAddOns.length === 0 && null}
      </section>

      <section className="container-page grid gap-10 py-16 sm:py-24 lg:grid-cols-12">
        <div className="lg:col-span-4">
          {requestMode ? (
            <>
              <SectionHeading eyebrow="Booking" title="Send the address" />
              <ul className="mt-6 space-y-2 text-[15px] text-mist-300">
                {RE_STEPS_REQUEST.slice(0, 2).map((s) => (
                  <li key={s.n}>· {s.text}</li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <SectionHeading eyebrow="Payment" title="Flexible checkout" />
              <ul className="mt-6 space-y-2 text-[15px] text-mist-300">
                {pay.allow_full && <li>· Pay in full by card, Apple Pay or Google Pay</li>}
                {pay.allow_deposit && (
                  <li>
                    · Or reserve with a {pay.deposit_type === "percent" ? `${pay.deposit_value}%` : formatMoney(pay.deposit_value)} deposit
                  </li>
                )}
                {pay.allow_pay_later && <li>· Or pay after the shoot, before download</li>}
              </ul>
            </>
          )}
          <TransitionLink href="/book" className={buttonStyles({ className: "mt-8" })}>
            Start booking <ArrowRight className="size-4" />
          </TransitionLink>
          <p className="mt-8 text-[14px] leading-relaxed text-mist-400">
            How do these compare?{" "}
            <TransitionLink href="/real-estate-photography-cost-tampa" className="text-bone-50 underline underline-offset-4 hover:text-accent-300">Real estate photography costs in Tampa</TransitionLink>
            {" · "}
            <TransitionLink href="/luxury-presence-alternative" className="text-bone-50 underline underline-offset-4 hover:text-accent-300">vs. Luxury Presence</TransitionLink>
            {" · "}
            <TransitionLink href="/plans" className="text-bone-50 underline underline-offset-4 hover:text-accent-300">Marketing plans</TransitionLink>
            {" · "}
            <TransitionLink href="/services#packages" className="text-bone-50 underline underline-offset-4 hover:text-accent-300">Not an agent? Packages for local businesses</TransitionLink>
          </p>
        </div>
        <div className="lg:col-span-8">
          <Faq items={faq} />
        </div>
      </section>
      <FinalCta title="Ready to book your shoot?" kicker={requestMode ? "Send the address." : "Two minutes, online."} {...RE_BOOK_CTA} />
    </>
  );
}
