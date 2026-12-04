/**
 * Short request forms that share one pipeline (OfferForm → submitOfferRequest → contact_leads):
 * the free Instagram audit, referrals and the two Tampa Maids bundles. Each lead is saved with
 * the page it came from as `source_path` and the offer name as `need`, so Admin → Contact leads
 * and the weekly report can tell them apart.
 *
 * Plain constants only (no server imports): the form, the validator and the tests share them.
 */
export type LeadOffer = {
  key: string;
  /** Page the form sits on; saved as the lead's source_path. */
  path: string;
  /** Saved as the lead's `need` and used in the email subject. */
  need: string;
  /** The offer-specific question. */
  detail: { label: string; placeholder: string; error: string };
  /** A second, optional or required, short answer. */
  second?: { label: string; placeholder: string; required?: string };
  businessLabel: string;
  noteLabel: string;
  button: string;
  /** Shown after a successful submit. */
  thanks: string;
};

export const LEAD_OFFERS = {
  "instagram-audit": {
    key: "instagram-audit",
    path: "/instagram-audit",
    need: "Free 5-point Instagram audit",
    detail: { label: "Your Instagram handle", placeholder: "@yourbusiness", error: "Add the Instagram handle you want checked" },
    second: { label: "What do you sell? (optional)", placeholder: "Restaurant, gym, salon, listings…" },
    businessLabel: "Business (optional)",
    noteLabel: "What would you like more of? (optional)",
    button: "Send my audit request",
    thanks: "Nate will look at your page and send your five notes within two business days, by text or email.",
  },
  referral: {
    key: "referral",
    path: "/referral",
    need: "Referral",
    detail: { label: "Who are you referring?", placeholder: "Their name and business", error: "Tell us who you are referring" },
    second: { label: "Best way to reach them", placeholder: "Their phone or email (ask them first)", required: "Add a phone or email for the person you are referring" },
    businessLabel: "Your business (optional)",
    noteLabel: "What do they need? (optional)",
    button: "Send the referral",
    thanks: "Thank you. Nate will reach out to them within one business day and tell you how it went.",
  },
  "airbnb-bundle": {
    key: "airbnb-bundle",
    path: "/airbnb-photos-and-cleaning",
    need: "Airbnb bundle: photos + turnover cleaning",
    detail: { label: "Where is the rental?", placeholder: "Address or neighborhood", error: "Tell us where the rental is" },
    second: { label: "Bedrooms and bathrooms (optional)", placeholder: "e.g. 2 bed, 2 bath" },
    businessLabel: "Listing or company name (optional)",
    noteLabel: "Anything we should know? (optional)",
    button: "Ask about the bundle",
    thanks: "Nate will call or text within one business day with a photo date and a cleaning quote.",
  },
  "realtor-bundle": {
    key: "realtor-bundle",
    path: "/listing-media-and-pre-sale-clean",
    need: "Realtor bundle: listing media + pre-sale clean",
    detail: { label: "Listing address", placeholder: "Street address and city", error: "Add the listing address" },
    second: { label: "Home size and target list date (optional)", placeholder: "e.g. 2,100 sq ft, live in two weeks" },
    businessLabel: "Brokerage (optional)",
    noteLabel: "Anything we should know? (optional)",
    button: "Ask about the bundle",
    thanks: "Nate will call or text within one business day with a clean date, a shoot date and both prices.",
  },
} as const satisfies Record<string, LeadOffer>;

export type LeadOfferKey = keyof typeof LEAD_OFFERS;
export const LEAD_OFFER_KEYS = Object.keys(LEAD_OFFERS) as [LeadOfferKey, ...LeadOfferKey[]];
