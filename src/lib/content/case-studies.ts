/**
 * Case studies: one entry per finished job. The page /case-studies/<slug> builds itself from
 * the entry, so a new case study is one copy-paste here, no new page code.
 *
 * How to add one (after each job):
 *   1. Fill in docs/case-study-template.md (it has the questions to ask the client).
 *   2. Copy the TEMPLATE entry below, paste it at the end of CASE_STUDIES, and fill it in.
 *   3. Keep `published: false` until the client has said yes in writing. Unpublished case
 *      studies show only while you work on the site (npm run dev), never on the live site.
 *   4. Put the photos in public/media/work/ and point `images` at them.
 *
 * Rules: only real numbers the client confirmed go in `results`. No numbers? Leave it [].
 * Tampa Maids has its own hand-built page (/case-studies/tampa-maids) and is not listed here.
 */

export type CaseStudyIndustry = "Real estate" | "Restaurants" | "Gyms & fitness" | "Salons & beauty" | "Retail" | "Events" | "Hospitality" | "Home services" | "Other";

export type CaseStudy = {
  /** Web address: /case-studies/<slug>. Lowercase words joined by dashes, e.g. "harbor-cafe". */
  slug: string;
  client: string;
  industry: CaseStudyIndustry;
  city: string;
  services: string[];
  /** When the job happened, "YYYY-MM-DD". */
  date: string;
  /** One sentence shown under the title and in Google. */
  summary: string;
  /** The job: what the client needed, in their words if you can. */
  problem: string;
  whatWeDid: string[];
  delivered: { label: string; count: number }[];
  /** Only numbers the client confirmed. Leave [] if you have none. */
  results: { label: string; value: string }[];
  quote?: { text: string; name: string; role: string };
  /** 1–3 images. First one is the big one at the top. */
  images: { src: string; alt: string }[];
  /** false = draft (only you see it). true = live. Needs the client's OK in writing. */
  published: boolean;
};

/** Copy this, fill it in, add it to CASE_STUDIES. Shown at /case-studies/template while you work on the site. */
export const TEMPLATE: CaseStudy = {
  slug: "template",
  client: "[CLIENT NAME]",
  industry: "Restaurants",
  city: "[CITY, e.g. St. Petersburg]",
  services: ["[e.g. Monthly Content Package]", "[e.g. Short vertical videos]"],
  date: "2026-12-01",
  summary: "[ONE SENTENCE: who they are and what we made for them.]",
  problem: "[THE JOB: what the client needed and why. Two or three sentences.]",
  whatWeDid: ["[STEP 1, e.g. Planned the shoot on a 15-minute call]", "[STEP 2, e.g. Shot before dinner service]", "[STEP 3, e.g. Edited and delivered in a shared folder]"],
  delivered: [
    { label: "Edited photos", count: 0 },
    { label: "Short vertical videos", count: 0 },
  ],
  results: [{ label: "[ONLY IF THE CLIENT CONFIRMED IT, e.g. Instagram followers in 60 days]", value: "[e.g. +412]" }],
  quote: { text: "[CLIENT QUOTE, in their words]", name: "[NAME]", role: "[ROLE, e.g. Owner]" },
  images: [{ src: "/media/photos/2-silos-taproom.jpg", alt: "[DESCRIBE THE PHOTO]" }],
  published: false,
};

export const CASE_STUDIES: CaseStudy[] = [
  // Paste filled-in case studies here.
];
