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
export type SitePage = { path: string; label: string; group: SiteGroup; top?: boolean };
export type SiteGroup = "Start here" | "Real estate" | "Businesses" | "Free offers" | "Guides" | "Company";

export const SITE_GROUPS: SiteGroup[] = ["Start here", "Real estate", "Businesses", "Free offers", "Guides", "Company"];

export const SITE_PAGES: SitePage[] = [
  { path: "", label: "Home", group: "Start here", top: true },
  { path: "/work", label: "Our work", group: "Start here", top: true },
  { path: "/services", label: "Services", group: "Start here", top: true },
  { path: "/book-a-call", label: "Book a free 15-minute call", group: "Start here", top: true },
  { path: "/contact", label: "Contact", group: "Start here", top: true },

  { path: "/real-estate", label: "Real estate photo and video", group: "Real estate", top: true },
  { path: "/pricing", label: "Real estate prices", group: "Real estate", top: true },
  { path: "/book", label: "Book a real estate shoot", group: "Real estate" },
  { path: "/listing-video-tampa", label: "Listing video in Tampa", group: "Real estate", top: true },
  { path: "/drone-real-estate-tampa", label: "Drone photo and video in Tampa", group: "Real estate", top: true },
  { path: "/matterport-3d-tour-tampa", label: "Matterport 3D tours in Tampa", group: "Real estate", top: true },
  { path: "/twilight-real-estate-photography-tampa", label: "Twilight real estate photos in Tampa", group: "Real estate" },
  { path: "/listing-media-and-pre-sale-clean", label: "Listing media plus a pre-sale clean", group: "Real estate" },

  { path: "/events", label: "Event photo and video", group: "Businesses", top: true },
  { path: "/content-package", label: "Monthly content package", group: "Businesses", top: true },
  { path: "/plans", label: "Marketing plans", group: "Businesses", top: true },
  { path: "/industries", label: "Photo and video by industry", group: "Businesses" },
  { path: "/media-buying-tampa", label: "Media buying in Tampa", group: "Businesses" },
  { path: "/short-form-video-tampa", label: "Short-form video in Tampa", group: "Businesses" },
  { path: "/airbnb-photos-and-cleaning", label: "Airbnb photos plus turnover cleaning", group: "Businesses" },

  { path: "/free-listing-reel", label: "Free listing reel for agents", group: "Free offers" },
  { path: "/instagram-audit", label: "Free 5-point Instagram audit", group: "Free offers" },
  { path: "/test-reel", label: "Free test reel", group: "Free offers" },
  { path: "/referral", label: "Refer a business", group: "Free offers" },

  { path: "/real-estate-photography-cost-tampa", label: "What real estate photography costs in Tampa", group: "Guides", top: true },
  { path: "/how-to-prepare-home-for-real-estate-photos-tampa", label: "How to get a home ready for photos", group: "Guides" },
  { path: "/luxury-presence-alternative", label: "Luxury Presence compared with Jennings Media", group: "Guides" },
  { path: "/insights", label: "Insights and field notes", group: "Guides" },

  { path: "/about", label: "About", group: "Company" },
  { path: "/join", label: "Join our creator network", group: "Company" },
  { path: "/privacy", label: "Privacy", group: "Company" },
  { path: "/terms", label: "Terms", group: "Company" },
];
