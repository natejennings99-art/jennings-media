import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { getPortfolio } from "@/lib/data/public";
import { AGENCY_SERVICES, ARTICLES } from "@/lib/content/agency";
import { LOCATIONS } from "@/lib/content/seo";
import { INDUSTRY_PAGES } from "@/lib/content/industries";
import { EVENT_AREA_PAGES } from "@/lib/content/event-areas";
import { SITE_GROUPS, SITE_PAGES } from "@/lib/content/site-pages";
import { TransitionLink } from "@/components/experience/transition";

/**
 * /site-map — every public page as a plain list of links, for people and for Google.
 * It reads the same lists as /sitemap.xml, so the two cannot drift apart.
 * Linked from the footer ("All pages"), which puts every page two clicks from any other.
 */
export const metadata: Metadata = {
  title: "All Pages",
  description: `Every page on the ${BRAND.name} website in one plain list: services, real estate media, events, free offers, guides, cities we cover and our work.`,
  alternates: { canonical: "/site-map" },
};

export const revalidate = 3600;

type Item = { href: string; label: string };

export default async function SiteMapPage() {
  const projects = await getPortfolio();
  const groups: { title: string; items: Item[] }[] = [
    ...SITE_GROUPS.map((g) => ({ title: g, items: SITE_PAGES.filter((p) => p.group === g).map((p) => ({ href: p.path || "/", label: p.label })) })),
    { title: "Services", items: AGENCY_SERVICES.map((s) => ({ href: `/services/${s.slug}`, label: s.title })) },
    { title: "Who we work with", items: INDUSTRY_PAGES.map((i) => ({ href: `/industries/${i.slug}`, label: i.name })) },
    { title: "Event coverage by area", items: EVENT_AREA_PAGES.map((a) => ({ href: `/events/${a.slug}`, label: `Events in ${a.name}` })) },
    { title: "Cities we cover", items: LOCATIONS.map((l) => ({ href: `/locations/${l.slug}`, label: l.city })) },
    { title: "Our work", items: projects.map((p) => ({ href: `/work/${p.slug}`, label: p.title })) },
    { title: "Articles", items: ARTICLES.map((a) => ({ href: `/insights/${a.slug}`, label: a.title })) },
  ];
  return (
    <section className="gutter pt-32 pb-24 sm:pt-44" aria-labelledby="site-map-title">
      <h1 id="site-map-title" className="font-display text-[clamp(2.5rem,7vw,5rem)] text-bone-50">
        All pages
      </h1>
      <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-mist-300">
        Everything on this site in one list. Not sure where to start?{" "}
        <TransitionLink href={BRAND.callHref} className="text-bone-50 underline underline-offset-4 hover:text-accent-300">
          Book a free 15-minute call
        </TransitionLink>{" "}
        or call{" "}
        <a href={BRAND.phoneHref} className="whitespace-nowrap text-bone-50 underline underline-offset-4 hover:text-accent-300">
          {BRAND.phone}
        </a>
        .
      </p>
      <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {groups
          .filter((g) => g.items.length > 0)
          .map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h2 className="label mb-4 text-mist-500">{g.title}</h2>
              <ul className="space-y-1">
                {g.items.map((i) => (
                  <li key={i.href}>
                    <TransitionLink href={i.href} className="block py-1.5 text-[16px] leading-snug text-mist-200 underline-offset-4 hover:text-bone-50 hover:underline">
                      {i.label}
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
      </div>
    </section>
  );
}
