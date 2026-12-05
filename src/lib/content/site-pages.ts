/**
 * Every fixed public page, in one list. Two things read it:
 *   - /sitemap.xml (for Google), and
 *   - /site-map (a plain page of links for people, linked from the footer).
 *
 * Why the plain page exists (Dec 2026): Search Console showed 17 pages "Discovered, not
 * indexed". A crawl of our own links found several pages with only one or two links
 * pointing at them, some three clicks from the homepage. Google gives little weight to a
 * page nothing links to. With /site-map in the footer, every page here is at most two
 * clicks from any other page.
 *
 * Adding a page? Add one line here and it lands in both places. Pages built from lists
 * (services, industries, event areas, cities, work, articles) are added by the two readers.
 */
/**
 * updated: the date the page's own content last changed (YYYY-MM-DD). It becomes <lastmod>
 * in sitemap.xml, so bump it when you change what a page says. Before Dec 2026 every URL
 * said "modified right now" on every crawl, which tells Google nothing and teaches it to
 * ignore our lastmod entirely.
 * noindex: kept on /site-map for people, but left out of sitemap.xml and marked noindex
 * on the page itself (the page sets its own robots metadata too).
 */
export type SitePage = { path: string; label: string; group: SiteGroup; top?: boolean; updated: string; noindex?: boolean };
export type SiteGroup = "Start here" | "Real estate" | "Businesses" | "Free offers" | "Guides" | "Company";

export const SITE_GROUPS: SiteGroup[] = ["Start here", "Real estate", "Businesses", "Free offers", "Guides", "Company"];

export const SITE_PAGES: SitePage[] = [
  { path: "", label: "Home", group: "Start here", top: true, updated: "2026-11-16" },
  { path: "/work", label: "Our work", group: "Start here", top: true, updated: "2026-11-16" },
  { path: "/services", label: "Services", group: "Start here", top: true, updated: "2026-12-05" },
  { path: "/book-a-call", label: "Book a free 15-minute call", group: "Start here", top: true, updated: "2026-11-14" },
  { path: "/contact", label: "Contact", group: "Start here", top: true, updated: "2026-11-16" },

  { path: "/real-estate", label: "Real estate photo and video", group: "Real estate", top: true, updated: "2026-12-05" },
  { path: "/pricing", label: "Real estate prices", group: "Real estate", top: true, updated: "2026-11-16" },
  { path: "/book", label: "Book a real estate shoot", group: "Real estate", updated: "2026-12-03" },
  { path: "/listing-video-tampa", label: "Listing video in Tampa", group: "Real estate", top: true, updated: "2026-11-16" },
  { path: "/drone-real-estate-tampa", label: "Drone photo and video in Tampa", group: "Real estate", top: true, updated: "2026-11-16" },
  { path: "/matterport-3d-tour-tampa", label: "Matterport 3D tours in Tampa", group: "Real estate", top: true, updated: "2026-11-16" },
  { path: "/twilight-real-estate-photography-tampa", label: "Twilight real estate photos in Tampa", group: "Real estate", updated: "2026-11-17" },
  { path: "/listing-media-and-pre-sale-clean", label: "Listing media plus a pre-sale clean", group: "Real estate", updated: "2026-12-04" },

  { path: "/events", label: "Event photo and video", group: "Businesses", top: true, updated: "2026-12-03" },
  { path: "/content-package", label: "Monthly content package", group: "Businesses", top: true, updated: "2026-11-08" },
  { path: "/plans", label: "Marketing plans", group: "Businesses", top: true, updated: "2026-12-03" },
  { path: "/industries", label: "Photo and video by industry", group: "Businesses", updated: "2026-12-04" },
  { path: "/media-buying-tampa", label: "Media buying in Tampa", group: "Businesses", updated: "2026-12-03" },
  { path: "/short-form-video-tampa", label: "Short-form video in Tampa", group: "Businesses", updated: "2026-12-03" },
  { path: "/airbnb-photos-and-cleaning", label: "Airbnb photos plus turnover cleaning", group: "Businesses", updated: "2026-12-04" },

  { path: "/free-listing-reel", label: "Free listing reel for agents", group: "Free offers", updated: "2026-12-03" },
  { path: "/instagram-audit", label: "Free 5-point Instagram audit", group: "Free offers", updated: "2026-12-04" },
  { path: "/test-reel", label: "Free test reel", group: "Free offers", updated: "2026-12-03", noindex: true },
  { path: "/referral", label: "Refer a business", group: "Free offers", updated: "2026-12-04" },

  { path: "/real-estate-photography-cost-tampa", label: "What real estate photography costs in Tampa", group: "Guides", top: true, updated: "2026-11-16" },
  { path: "/how-to-prepare-home-for-real-estate-photos-tampa", label: "How to get a home ready for photos", group: "Guides", updated: "2026-11-16" },
  { path: "/luxury-presence-alternative", label: "Luxury Presence compared with Jennings Media", group: "Guides", updated: "2026-12-03" },
  { path: "/insights", label: "Insights and field notes", group: "Guides", updated: "2026-12-03" },

  { path: "/about", label: "About", group: "Company", updated: "2026-12-04" },
  { path: "/join", label: "Join our creator network", group: "Company", updated: "2026-11-16" },
  { path: "/privacy", label: "Privacy", group: "Company", updated: "2026-09-30" },
  { path: "/terms", label: "Terms", group: "Company", updated: "2026-09-30" },
];
