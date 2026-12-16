import type { MetadataRoute } from "next";
import { getPortfolio } from "@/lib/data/public";
import { AGENCY_SERVICES, ARTICLES } from "@/lib/content/agency";
import { LOCATIONS } from "@/lib/content/seo";
import { INDUSTRY_PAGES } from "@/lib/content/industries";
import { CASE_STUDIES } from "@/lib/content/case-studies";
import { EVENT_AREA_PAGES } from "@/lib/content/event-areas";
import { SITE_PAGES } from "@/lib/content/site-pages";
import { env } from "@/lib/env";

export const revalidate = 3600;

const abs = (u: string) => (u.startsWith("http") ? u : `${env.siteUrl}${u}`);

/**
 * Image entries only for our own photography (/media/...). Third-party concept images
 * don't belong in the sitemap, and their query strings (&) aren't XML-escaped by Next,
 * which made the whole sitemap invalid.
 */
function ownImages(src: string | null | undefined) {
  return src && src.startsWith("/media/") ? { images: [abs(src)] } : {};
}

/**
 * <lastmod> for pages built from a list: the date that list or its page template last
 * changed. Bump the matching date when you edit one. (Fixed pages carry their own date in
 * SITE_PAGES.) A real date beats "now": Google ignores a lastmod that changes every crawl.
 */
const LIST_UPDATED = {
  services: "2026-12-04",
  industries: "2026-12-04",
  events: "2026-12-03",
  locations: "2026-12-04",
  work: "2026-11-16",
  caseStudies: "2026-12-07",
} as const;
const day = (d: string) => new Date(`${d}T12:00:00Z`);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getPortfolio();
  // noindex pages (e.g. /test-reel, a DC/Miami venue offer) stay off the sitemap.
  const staticPages = SITE_PAGES.filter((p) => !p.noindex).map(({ path, top, updated }) => ({
    url: `${env.siteUrl}${path}`,
    lastModified: day(updated),
    changeFrequency: path === "" ? ("weekly" as const) : ("monthly" as const),
    priority: path === "" ? 1 : top ? 0.9 : 0.6,
  }));
  return [
    ...staticPages,
    ...AGENCY_SERVICES.map((s) => ({ url: `${env.siteUrl}/services/${s.slug}`, lastModified: day(LIST_UPDATED.services), changeFrequency: "monthly" as const, priority: 0.85, ...ownImages(s.image) })),
    ...INDUSTRY_PAGES.map((i) => ({ url: `${env.siteUrl}/industries/${i.slug}`, lastModified: day(LIST_UPDATED.industries), changeFrequency: "monthly" as const, priority: 0.8, ...ownImages(i.examples[0]?.src) })),
    ...EVENT_AREA_PAGES.map((a) => ({ url: `${env.siteUrl}/events/${a.slug}`, lastModified: day(LIST_UPDATED.events), changeFrequency: "monthly" as const, priority: 0.8, ...ownImages(a.photos[0]?.src) })),
    ...LOCATIONS.map((l) => ({ url: `${env.siteUrl}/locations/${l.slug}`, lastModified: day(LIST_UPDATED.locations), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...projects.map((p) => ({
      url: `${env.siteUrl}/work/${p.slug}`,
      lastModified: day(LIST_UPDATED.work),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      ...ownImages(p.cover_image_url),
      ...(p.hover_video_url && p.cover_image_url
        ? { videos: [{ title: p.title, thumbnail_loc: abs(p.cover_image_url), description: p.summary ?? p.title, content_loc: abs(p.hover_video_url) }] }
        : {}),
    })),
    ...CASE_STUDIES.filter((c) => c.published).map((c) => ({ url: `${env.siteUrl}/case-studies/${c.slug}`, lastModified: day(LIST_UPDATED.caseStudies), changeFrequency: "yearly" as const, priority: 0.7, ...ownImages(c.images[0]?.src) })),
    ...ARTICLES.map((a) => ({ url: `${env.siteUrl}/insights/${a.slug}`, lastModified: new Date(`${a.date}T12:00:00Z`), changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
