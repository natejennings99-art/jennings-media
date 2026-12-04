import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { EVENT_AREA_PAGES, EVENT_AREA_STEPS, findEventArea } from "@/lib/content/event-areas";
import { PageIntro } from "@/components/agency/page-intro";
import { SectionLabel } from "@/components/agency/section-label";
import { CallForm } from "@/components/agency/call-form";
import { PhotoGallery } from "@/components/agency/photo-gallery";
import { TransitionLink } from "@/components/experience/transition";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/json-ld";
import { env } from "@/lib/env";

export const dynamicParams = false;

export function generateStaticParams() {
  return EVENT_AREA_PAGES.map((a) => ({ area: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/events/[area]">): Promise<Metadata> {
  const a = findEventArea((await params).area);
  if (!a) return {};
  return {
    title: a.seoTitle,
    description: a.description,
    alternates: { canonical: `/events/${a.slug}` },
    openGraph: { title: a.seoTitle, description: a.description, url: `/events/${a.slug}`, images: [{ url: a.photos[0]?.src ?? "/opengraph-image" }] },
  };
}

const cta = "group inline-flex h-15 items-center gap-3 rounded-full bg-accent-300 pr-2 pl-7 text-[14px] font-semibold tracking-[0.04em] text-ink-950 uppercase transition-colors hover:bg-bone-50";
const h2 = "font-display text-[clamp(2rem,4vw,3.5rem)] text-bone-50";

export default async function EventAreaPage({ params }: PageProps<"/events/[area]">) {
  const a = findEventArea((await params).area);
  if (!a) notFound();
  const path = `/events/${a.slug}`;
  const others = EVENT_AREA_PAGES.filter((o) => o.slug !== a.slug);
  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${env.siteUrl}${path}#service`,
    name: `Event photography and video in ${a.name}`,
    serviceType: "Event photography",
    description: a.description,
    url: `${env.siteUrl}${path}`,
    areaServed: [a.name, ...a.nearby].map((name) => ({ "@type": "Place", name: `${name}, FL` })),
    provider: { "@id": `${env.siteUrl}/#organization`, "@type": "ProfessionalService", name: BRAND.name, url: env.siteUrl, telephone: BRAND.phone },
  };

  return (
    <>
      <JsonLd data={[serviceLd, faqSchema(a.faqs), breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Events", path: "/events" }, { name: a.name, path }])]} />
      <PageIntro
        label={a.label}
        title={
          <>
            {a.h1[0]}
            <br />
            <span className="text-[0.8em] text-accent-300 sm:text-[1em]">{a.h1[1]}</span>
          </>
        }
        aside={
          <a href="#book" className={cta}>
            Book a call
            <span className="grid size-11 place-items-center rounded-full bg-ink-950 text-bone-50 transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="size-5" />
            </span>
          </a>
        }
      >
        {a.intro}
      </PageIntro>

      <section className="gutter pb-24" aria-labelledby="types-title">
        <SectionLabel index="01" className="mb-6">
          What we cover
        </SectionLabel>
        <h2 id="types-title" className={h2}>
          Events we cover in {a.name}.
        </h2>
        <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2">
          {a.eventTypes.map((t) => (
            <li key={t.title} className="bg-ink-950 p-7 sm:p-8">
              <h3 className="text-[20px] font-semibold tracking-tight text-bone-50">{t.title}</h3>
              <p className="mt-3 text-[15.5px] leading-relaxed text-mist-400">{t.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="gutter pb-24" aria-labelledby="places-title">
        <SectionLabel index="02" className="mb-6">
          Local venues
        </SectionLabel>
        <h2 id="places-title" className={h2}>
          Where {a.name} events happen.
        </h2>
        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/15">
                <th scope="col" className="py-3.5 pr-4 text-[13px] tracking-wide text-mist-400 uppercase">Place</th>
                <th scope="col" className="px-4 py-3.5 text-[13px] tracking-wide text-mist-400 uppercase">Good for</th>
                <th scope="col" className="py-3.5 pl-4 text-[13px] tracking-wide text-mist-400 uppercase">What to plan for</th>
              </tr>
            </thead>
            <tbody>
              {a.places.map((pl) => (
                <tr key={pl.name} className="border-b border-white/[0.07] align-top">
                  <th scope="row" className="py-4 pr-4 text-[15.5px] font-semibold text-bone-50">{pl.name}</th>
                  <td className="px-4 py-4 text-[15px] text-mist-300">{pl.kind}</td>
                  <td className="py-4 pl-4 text-[15px] leading-relaxed text-mist-300">{pl.plan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 max-w-2xl text-[14px] leading-relaxed text-mist-500">
          These are well-known local places, listed to help you plan. They are not our clients, and we are not saying we have worked at each one. Events we have shot are on the{" "}
          <TransitionLink href="/events" className="text-bone-50 underline underline-offset-4 hover:text-accent-300">
            events page
          </TransitionLink>
          . Your venue is not on the list? We still come.
        </p>
      </section>

      <section className="gutter grid gap-14 pb-24 lg:grid-cols-12 lg:gap-10" aria-labelledby="notes-title">
        <div className="lg:col-span-5">
          <SectionLabel index="03" className="mb-6">
            Good to know
          </SectionLabel>
          <h2 id="notes-title" className={h2}>
            Planning a shoot in {a.name}.
          </h2>
          <ul className="mt-10 space-y-5 border-t border-white/10 pt-10">
            {a.notes.map((n) => (
              <li key={n} className="text-[16px] leading-relaxed text-mist-300">
                {n}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[15px] text-mist-400">Also nearby: {a.nearby.join(", ")}.</p>
        </div>
        <div className="lg:col-span-7">
          <SectionLabel index="04" className="mb-6">
            From our events
          </SectionLabel>
          <PhotoGallery photos={a.photos} columns={2} />
          <p className="mt-4 text-[14px] leading-relaxed text-mist-500">{a.photosCaption}</p>
        </div>
      </section>

      <section className="gutter pb-24" aria-labelledby="steps-title">
        <SectionLabel index="05" className="mb-6">
          How it works
        </SectionLabel>
        <h2 id="steps-title" className="sr-only">
          How booking event coverage works
        </h2>
        <ol className="grid gap-8 border-t border-white/10 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {EVENT_AREA_STEPS.map((s, i) => (
            <li key={s.title}>
              <p className="font-mono text-sm text-accent-300">0{i + 1}</p>
              <p className="mt-3 text-[18px] font-semibold tracking-tight text-bone-50">{s.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-mist-400">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="gutter pb-24" aria-labelledby="faq-title">
        <SectionLabel index="06" className="mb-6">
          Questions
        </SectionLabel>
        <h2 id="faq-title" className="sr-only">
          Questions about event photography in {a.name}
        </h2>
        <div className="max-w-[72ch] space-y-6">
          {a.faqs.map((f) => (
            <details key={f.q} className="border-b border-white/10 pb-5">
              <summary className="cursor-pointer text-[18px] text-bone-50">{f.q}</summary>
              <p className="mt-3 text-[16px] leading-relaxed text-mist-300">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="book" className="gutter grid scroll-mt-28 gap-14 pb-24 lg:grid-cols-12" aria-labelledby="book-title">
        <div className="lg:col-span-7">
          <SectionLabel index="07" className="mb-6">
            Book a call
          </SectionLabel>
          <h2 id="book-title" className={`mb-10 ${h2}`}>
            Tell us about your event.
          </h2>
          <CallForm page={path} businessPlaceholder="Company, group or venue" />
        </div>
        <aside className="space-y-10 lg:col-span-4 lg:col-start-9 lg:pt-36">
          <div>
            <SectionLabel className="mb-4">Rather call or text?</SectionLabel>
            <a href={BRAND.phoneHref} className="text-lg text-bone-50 hover:text-accent-300">
              {BRAND.phone}
            </a>
            <p className="mt-1 text-[15px] text-mist-500">{BRAND.hours}</p>
          </div>
          <div>
            <SectionLabel className="mb-4">Price</SectionLabel>
            <p className="text-[15.5px] leading-relaxed text-mist-300">Event coverage is quoted on the call, once we know the hours and whether you want photo, video or both.</p>
          </div>
        </aside>
      </section>

      <nav className="gutter pb-32" aria-labelledby="other-areas-title">
        <h2 id="other-areas-title" className="mb-6">
          <SectionLabel>More event coverage</SectionLabel>
        </h2>
        <ul className="flex flex-wrap gap-3">
          {[{ href: "/events", label: "All event work" }, ...others.map((o) => ({ href: `/events/${o.slug}`, label: `Events in ${o.name}` })), { href: "/locations/westchase", label: "Westchase real estate media" }]
            .filter((l) => l.href !== "/locations/westchase" || a.slug === "westchase")
            .map((l) => (
              <li key={l.href}>
                <TransitionLink href={l.href} className="inline-flex h-11 items-center rounded-full border border-white/15 px-5 text-[14px] text-mist-300 transition-colors hover:border-accent-300 hover:text-bone-50">
                  {l.label}
                </TransitionLink>
              </li>
            ))}
        </ul>
      </nav>
    </>
  );
}
