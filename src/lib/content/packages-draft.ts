/**
 * /packages — DRAFT. Three photo and video packages for local businesses.
 *
 * Hidden until the owner sets prices: the page is noindex, is not in the sitemap and is not
 * linked from the nav, the footer or any other page. To publish it:
 *   1. put a whole-dollar number in each `price` below,
 *   2. check each `includes` list is what you want to sell,
 *   3. set PACKAGES_PAGE_LIVE to true (that removes noindex and the draft banner), then
 *   4. add "/packages" to the sitemap and link it from /services.
 *
 * What is in each package is a starting suggestion built from offers already on the site
 * (the monthly content package, the Starter plan). It is not a promise to anyone yet.
 */
export const PACKAGES_PAGE_LIVE = false;

export type DraftPackage = { slug: string; name: string; per: "shoot" | "month"; price: number | null; forWho: string; includes: string[]; recommended?: boolean };

export const DRAFT_PACKAGES: DraftPackage[] = [
  {
    slug: "one-shoot",
    name: "One Shoot",
    per: "shoot",
    price: null, // [PRICE]
    forWho: "You need good photos and a few videos now, with no monthly plan.",
    includes: ["One visit to your business", "A set of edited photos", "Two short vertical videos", "Sized for your website, Google listing and social pages"],
  },
  {
    slug: "monthly-content",
    name: "Monthly Content",
    per: "month",
    price: null, // [PRICE]
    forWho: "You want new things to post every month without thinking about it.",
    includes: ["One shoot every month", "A set of edited photos each month", "Four short vertical videos each month", "Everything ready to post"],
    recommended: true,
  },
  {
    slug: "content-and-posting",
    name: "Content + Posting",
    per: "month",
    price: null, // [PRICE]
    forWho: "You want us to make it and post it for you.",
    includes: ["Everything in Monthly Content", "We post for you on two platforms", "A simple report each month", "One call a month to plan what is next"],
  },
];

export const packagePriceLabel = (p: Pick<DraftPackage, "price">) => (p.price == null ? "[PRICE]" : `$${p.price.toLocaleString("en-US")}`);
