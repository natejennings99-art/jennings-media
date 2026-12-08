import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { CASE_STUDIES, TEMPLATE, type CaseStudy } from "@/lib/content/case-studies";
import { showPlaceholders } from "@/lib/content/offers";
import { PageIntro } from "@/components/agency/page-intro";
import { SectionLabel } from "@/components/agency/section-label";
import { FinalCta } from "@/components/agency/final-cta";
import { JsonLd, breadcrumbSchema } from "@/components/seo/json-ld";

/**
 * One case study, built from an entry in src/lib/content/case-studies.ts.
 * Drafts (published: false) and the fill-in TEMPLATE only exist while working on the site.
 */
export const dynamicParams = false;

function visible(): CaseStudy[] {
  return showPlaceholders() ? [...CASE_STUDIES, TEMPLATE] : CASE_STUDIES.filter((c) => c.published);
}

const find = (slug: string) => visible().find((c) => c.slug === slug) ?? null;

export function generateStaticParams() {
  // A build needs at least one path; the template stands in (and is a 404 on the live site).
  const list = visible();
  return (list.length ? list : [TEMPLATE]).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const c = find((await params).slug);
  if (!c) return {};
  return {
    title: `Case Study: ${c.client}`,
    description: c.summary,
    alternates: { canonical: `/case-studies/${c.slug}` },
    openGraph: { images: c.images[0] ? [{ url: c.images[0].src }] : undefined },
    robots: c.published ? undefined : { index: false, follow: false },
  };
}

const h2 = "font-display text-[clamp(2rem,4vw,3.5rem)] text-bone-50 lg:col-span-4";

export default async function CaseStudyPage({ params }: PageProps<"/case-studies/[slug]">) {
  const c = find((await params).slug);
  if (!c) notFound();
  const [hero, ...more] = c.images;
  const year = c.date.slice(0, 4);

  return (
    <>
      {c.published && <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Work", path: "/work" }, { name: c.client, path: `/case-studies/${c.slug}` }])} />}
      {!c.published && (
        <p className="gutter pt-28 text-[13px] text-accent-300" data-placeholder="case-study">
          DRAFT: only you see this page. Set <code>published: true</code> in src/lib/content/case-studies.ts once the client says yes in writing.
        </p>
      )}
      <PageIntro label={`Case study · ${c.industry} · ${c.city} · ${year}`} title={<>{c.client}</>}>
        {c.summary}
      </PageIntro>

      {hero && (
        <section className="gutter pb-20" aria-label="Photo">
          <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-ink-900">
            <Image src={hero.src} alt={hero.alt} fill sizes="100vw" className="object-cover" priority />
          </div>
        </section>
      )}

      <section className="gutter grid gap-12 pb-20 lg:grid-cols-12" aria-labelledby="cs-job">
        <h2 id="cs-job" className={h2}>
          The job
        </h2>
        <div className="space-y-6 lg:col-span-8">
          <p className="text-[17px] leading-relaxed text-mist-300">{c.problem}</p>
          <p className="label text-mist-500">Services: {c.services.join(" · ")}</p>
        </div>
      </section>

      <section className="gutter grid gap-12 pb-20 lg:grid-cols-12" aria-labelledby="cs-did">
        <h2 id="cs-did" className={h2}>
          What we did
        </h2>
        <ol className="space-y-4 lg:col-span-8">
          {c.whatWeDid.map((s, i) => (
            <li key={s} className="flex gap-4 text-[17px] leading-relaxed text-mist-200">
              <span className="font-mono text-sm text-accent-300">0{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      </section>

      <section className="gutter pb-20" aria-labelledby="cs-delivered">
        <SectionLabel className="mb-6">Delivered</SectionLabel>
        <h2 id="cs-delivered" className="sr-only">
          What we delivered
        </h2>
        <ul className="grid gap-px overflow-hidden rounded-md border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {c.delivered.map((d) => (
            <li key={d.label} className="bg-ink-950 p-6">
              <p className="font-display text-[clamp(2.5rem,5vw,3.5rem)] leading-none text-bone-50">{d.count}</p>
              <p className="mt-3 text-[15px] text-mist-400">{d.label}</p>
            </li>
          ))}
        </ul>
      </section>

      {c.results.length > 0 && (
        <section className="gutter grid gap-12 pb-20 lg:grid-cols-12" aria-labelledby="cs-results">
          <h2 id="cs-results" className={h2}>
            Results
          </h2>
          <ul className="space-y-4 lg:col-span-8">
            {c.results.map((r) => (
              <li key={r.label} className="flex gap-3 text-[17px] leading-snug text-mist-200">
                <Check className="mt-1 size-4 shrink-0 text-accent-300" aria-hidden />
                <span>
                  <strong className="text-bone-50">{r.value}</strong> {r.label}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {c.quote && (
        <section className="gutter pb-20" aria-label="What the client said">
          <figure className="max-w-4xl border-l-2 border-accent-300 pl-6 sm:pl-10">
            <blockquote className="font-display text-[clamp(1.5rem,3vw,2.5rem)] leading-snug text-bone-50">&ldquo;{c.quote.text}&rdquo;</blockquote>
            <figcaption className="mt-5 text-[15px] text-mist-400">
              {c.quote.name}, {c.quote.role}, {c.client}
            </figcaption>
          </figure>
        </section>
      )}

      {more.length > 0 && (
        <section className="gutter grid gap-4 pb-24 sm:grid-cols-2" aria-label="More photos">
          {more.map((img) => (
            <div key={img.src} className="relative aspect-[4/3] overflow-hidden rounded-md bg-ink-900">
              <Image src={img.src} alt={img.alt} fill sizes="(min-width:640px) 50vw, 100vw" className="object-cover" />
            </div>
          ))}
        </section>
      )}

      <FinalCta title="Want work like this?" kicker="Let's talk." />
    </>
  );
}
