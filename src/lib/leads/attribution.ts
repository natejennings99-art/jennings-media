/**
 * Where a lead came from: UTM tags, the outside page that linked to us, and the first page
 * they landed on. Pure functions with no server or browser imports, shared by the forms
 * (capture), the lead pipeline (save), Admin → Contact leads (show) and
 * scripts/weekly-lead-report.mjs (count).
 *
 * The browser keeps the first touch of a visit in sessionStorage and every form sends it
 * along as hidden `attr_*` fields. Nothing here identifies a person: the referrer is cut
 * down to site and path (no query string), and values are length-capped.
 */
export const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
export const ATTRIBUTION_KEYS = [...UTM_KEYS, "referrer", "landing_page"] as const;
export type AttributionKey = (typeof ATTRIBUTION_KEYS)[number];
export type Attribution = Partial<Record<AttributionKey, string>>;

/** Hidden form field name for a key ("attr_utm_source"). */
export const attrField = (k: AttributionKey) => `attr_${k}`;
export const ATTRIBUTION_STORAGE_KEY = "jm_first_touch";

const tidy = (v: unknown, max = 200) =>
  typeof v === "string"
    ? v
        .replace(/[\u0000-\u001f\u007f<>]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, max)
    : "";

/** "https://l.instagram.com/?u=..." → "l.instagram.com". Site and path only, never the query string. */
export function tidyReferrer(raw: unknown, ownHost = ""): string {
  const s = tidy(raw, 500);
  if (!s) return "";
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `https://${s}`);
    if (!/^https?:$/.test(u.protocol) && u.protocol !== "android-app:") return "";
    const host = u.hostname.replace(/^www\./, "");
    if (!host || (ownHost && host === ownHost.replace(/^www\./, "").replace(/:\d+$/, ""))) return "";
    const path = u.pathname === "/" ? "" : u.pathname;
    return `${host}${path}`.slice(0, 200);
  } catch {
    return "";
  }
}

/** Only a path on our own site ("/links"), without the query string. */
export function tidyLandingPage(raw: unknown): string {
  const s = tidy(raw, 300);
  if (!s.startsWith("/") || s.startsWith("//")) return "";
  return s.split(/[?#]/)[0].slice(0, 200);
}

/** What the browser records on the first page of a visit. */
export function firstTouch(loc: { search: string; pathname: string; host: string }, referrer: string): Attribution {
  const out: Attribution = {};
  const params = new URLSearchParams(loc.search);
  for (const k of UTM_KEYS) {
    const v = tidy(params.get(k), 120);
    if (v) out[k] = v;
  }
  const ref = tidyReferrer(referrer, loc.host);
  if (ref) out.referrer = ref;
  const landing = tidyLandingPage(loc.pathname);
  if (landing) out.landing_page = landing;
  return out;
}

/** Reads the hidden `attr_*` fields (or a nested `attribution` object from a JSON post) off a submission. */
export function parseAttribution(raw: Record<string, unknown>): Attribution {
  const nested = raw.attribution && typeof raw.attribution === "object" ? (raw.attribution as Record<string, unknown>) : {};
  const out: Attribution = {};
  for (const k of ATTRIBUTION_KEYS) {
    const v = raw[attrField(k)] ?? nested[k];
    const cleaned = k === "referrer" ? tidyReferrer(v) : k === "landing_page" ? tidyLandingPage(v) : tidy(v, 120);
    if (cleaned) out[k] = cleaned;
  }
  return out;
}

export const hasAttribution = (a: Attribution | null | undefined): a is Attribution => Boolean(a && Object.keys(a).length);

const KNOWN_SITES: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "Facebook"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)google\.[a-z.]+$/, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "LinkedIn"],
  [/(^|\.)yelp\.com$/, "Yelp"],
  [/(^|\.)nextdoor\.com$/, "Nextdoor"],
  [/(^|\.)tampamaidscleaning\.com$/, "Tampa Maids site"],
];

/**
 * One plain label for reports: the UTM source if the link was tagged, else the site that
 * sent them, else "Direct or unknown" (typed the address, tapped a text message, or the
 * browser hid the referrer).
 */
export function leadSource(a: Attribution | null | undefined): string {
  if (!hasAttribution(a)) return "Direct or unknown";
  if (a.utm_source) return a.utm_medium ? `${a.utm_source} (${a.utm_medium})` : a.utm_source;
  if (a.referrer) {
    const host = a.referrer.split("/")[0];
    return KNOWN_SITES.find(([re]) => re.test(host))?.[1] ?? host;
  }
  return "Direct or unknown";
}

const LABELS: Record<AttributionKey, string> = {
  utm_source: "Source",
  utm_medium: "Medium",
  utm_campaign: "Campaign",
  utm_content: "Content",
  utm_term: "Term",
  referrer: "Came from site",
  landing_page: "First page",
};
export const attributionLabel = (k: AttributionKey) => LABELS[k];

export const ATTRIBUTION_HEADING = "Where this lead came from";

/** Plain lines for emails, log lines and the message fallback. Empty when nothing was captured. */
export function attributionLines(a: Attribution | null | undefined): string[] {
  if (!hasAttribution(a)) return [];
  return ATTRIBUTION_KEYS.filter((k) => a[k]).map((k) => `${LABELS[k]}: ${a[k]}`);
}

/** Appended to a lead's message when the database has no `attribution` column yet. */
export function withAttributionFooter(message: string, a: Attribution | null | undefined): string {
  const lines = attributionLines(a);
  return lines.length ? `${message}\n\n${ATTRIBUTION_HEADING}\n${lines.join("\n")}` : message;
}

/** The reverse of withAttributionFooter, so Admin and the weekly report can read either form. */
export function splitAttributionFooter(message: string): { message: string; attribution: Attribution } {
  const at = message.lastIndexOf(`\n\n${ATTRIBUTION_HEADING}\n`);
  if (at === -1) return { message, attribution: {} };
  const attribution: Attribution = {};
  for (const line of message.slice(at + ATTRIBUTION_HEADING.length + 3).split("\n")) {
    const i = line.indexOf(": ");
    const key = ATTRIBUTION_KEYS.find((k) => LABELS[k] === line.slice(0, i));
    if (i > 0 && key) attribution[key] = line.slice(i + 2);
  }
  return { message: message.slice(0, at), attribution };
}

/** Attribution for a saved lead row: the column if the database has it, else the message footer. */
export function attributionOf(lead: { attribution?: unknown; message?: string | null }): Attribution {
  if (lead.attribution && typeof lead.attribution === "object") {
    const fromColumn = parseAttribution({ attribution: lead.attribution });
    if (hasAttribution(fromColumn)) return fromColumn;
  }
  return splitAttributionFooter(lead.message ?? "").attribution;
}
