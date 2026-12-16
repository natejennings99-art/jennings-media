/**
 * "Book a call" — the free 15-minute call. One form, used on /book-a-call and at the
 * bottom of every industry page. Plain constants so the form and the server share them.
 */
import { INDUSTRY_PAGES } from "./industries";
import { EVENT_AREA_PAGES } from "./event-areas";

export { BEST_TIMES } from "./content-package";

export const CALL_TOPICS = ["Photo", "Video", "Social content", "Not sure yet"] as const;

/** Pages that carry the form. The lead is saved with the page it came from. */
/** Other landing pages that end in the call form (kept in one list so the validator knows them). */
export const CALL_LANDING_PAGES = ["/media-buying-tampa", "/short-form-video-tampa", "/packages"] as const;

export const CALL_PAGES = ["/book-a-call", "/start", ...INDUSTRY_PAGES.map((i) => `/industries/${i.slug}`), ...EVENT_AREA_PAGES.map((a) => `/events/${a.slug}`), ...CALL_LANDING_PAGES] as [string, ...string[]];

export const CALL = {
  name: "Free 15-minute call",
  path: "/book-a-call",
  steps: [
    { title: "Send the form", body: "Name, phone and a good time. It takes about a minute." },
    { title: "Nate calls you", body: "Within one business day, at the time of day you picked." },
    { title: "You decide", body: "15 minutes. If we are a fit, we send a simple plan and a price. If not, no hard feelings." },
  ],
} as const;
