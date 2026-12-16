/**
 * Content for /luxury-presence-alternative.
 *
 * Search Console shows people searching "luxury presence vs jennings media"
 * (12 impressions, 0 clicks, misspelled both times) — a vendor-comparison
 * query, which means someone actively choosing. Nothing on the site answered
 * it.
 *
 * Everything said about Luxury Presence here is taken from their own public
 * site: the product list is their navigation, and the absence of published
 * pricing is a fact (their /pricing path 404s; the site routes to "book a demo").
 * Nothing is invented and nothing is disparaged — a comparison page that
 * misrepresents a competitor is both dishonest and a Lanham Act problem, and
 * an agent can see through it anyway.
 *
 * Dec 2026 pass (100+ searches now compare the two):
 *  - Their site refused an automated re-check on 2026-12-03 (HTTP 403), so NO new claims
 *    about them were added. Rows we could not trace to their public site ("you own the
 *    files: varies by plan", where they are based) were removed rather than guessed at.
 *  - Two things about US were wrong and are fixed: we do build landing pages (see
 *    /services/web-design), and delivered media is licensed, not "owned outright" (see
 *    /terms, Licensing).
 *  - The page gained what a comparer needs next: what we deliver, what it costs, how
 *    agents use both, and a way to act.
 */


/** When a person last read their public site for this page. Update it when you re-check. */
export const COMPARE_CHECKED = "October 13, 2026";
export const COMPARE_SOURCE = "luxurypresence.com";

export const COMPARE_FAQ = [
  {
    q: "Is Jennings Media a Luxury Presence competitor?",
    a: "Not really, and that is the honest answer. Luxury Presence sells software: a website, a CRM, AI tools and managed advertising. We are a production studio: we turn up at your listing and shoot it. Plenty of agents use a platform for their site and someone local for the photography, because those are different jobs.",
  },
  {
    q: "What does Luxury Presence cost?",
    a: "We do not know, and we will not guess. When we checked, their site did not publish pricing and routed you to a demo. Ask them directly. Our prices are published, and you can request a shoot online without talking to anyone.",
  },
  {
    q: "Which should I choose?",
    a: "If you need a branded website, a CRM and ongoing marketing run for you, a platform is the right shape of thing and we would tell you so. If you need this week's listing photographed, filmed and delivered quickly by someone in Tampa Bay, that is us.",
  },
  {
    q: "Can I use both?",
    a: "Yes, and many agents do. A platform hosts your brand; we supply the photography and video that goes on it. We deliver standard photo and video files, so they upload to any website.",
  },
  {
    q: "Can I put your photos and video on my Luxury Presence website?",
    a: "Yes. You get a license to use the delivered media to market the property on the MLS, listing portals, your own website, print and social media for the life of the listing. Jennings Media keeps the copyright. The details are in our terms.",
  },
  {
    q: "Do you build real estate websites?",
    a: "We build landing pages and lead funnels for local businesses and agents. We do not offer a real estate website platform or a CRM. If that is what you are shopping for, a platform is the better fit.",
  },
  {
    q: "Do you lock me into a contract?",
    a: "No. Shoots are booked and paid per job. There is no subscription, no minimum term and nothing to cancel.",
  },
  {
    q: "How fast do I get my listing media?",
    a: "Photos are delivered the next morning, ready for the MLS. Films and reels take about 48 hours.",
  },
] as const;

/**
 * Facts only. `lp` is what their public site said when we checked (COMPARE_CHECKED);
 * `jm` is true of us and backed by another page on this site.
 */
export const COMPARE_ROWS = [
  { label: "What it is", lp: "Marketing platform and software", jm: "Local photo and video studio" },
  { label: "Pricing", lp: "Not published on their site; book a demo", jm: "Published on our pricing page" },
  { label: "How you buy", lp: "Subscription plans", jm: "Per shoot, no contract" },
  { label: "Website and CRM", lp: "Yes, core to the product", jm: "No platform or CRM; landing pages only" },
  { label: "Listing photos, video and drone", lp: "Not listed as a product on their site", jm: "Yes, that is the service" },
  { label: "Where", lp: "Online, nationwide", jm: "On site in Tampa Bay and Washington, DC" },
] as const;

/** How an agent uses a platform and a local studio together. Describes our side only. */
export const COMPARE_BOTH_STEPS = [
  { title: "Your platform holds the brand", body: "Your website, your CRM and your ads live wherever you chose to build them." },
  { title: "We shoot the listing", body: "Photos, a listing film, a vertical reel, drone where the airspace allows, and a floor plan." },
  { title: "You upload the files", body: "Photos arrive the next morning and films in about 48 hours, as standard files that work on any site, the MLS and social." },
] as const;
