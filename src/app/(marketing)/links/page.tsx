import type { Metadata } from "next";
import { ArrowUpRight, MessageSquare, Phone } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { TransitionLink } from "@/components/experience/transition";

/**
 * /links — the one link for the Instagram bio. Three big buttons (book a call, the free
 * listing reel, the portfolio), then a few smaller ones and one-tap call and text.
 *
 * Put this in the bio so leads are tagged as coming from Instagram:
 *   https://jennings-media.com/links?utm_source=instagram&utm_medium=social&utm_campaign=bio
 * The tags are remembered for the visit, so a form filled in three pages later still shows
 * "instagram (social)" in Admin → Contact leads and the weekly report.
 *
 * noindex: it is a menu for people who already found us, not a page to rank.
 */
export const metadata: Metadata = {
  title: "Links",
  description: `${BRAND.name}: book a free call, get a free listing reel, or see the work.`,
  alternates: { canonical: "/links" },
  robots: { index: false, follow: true },
};

const MAIN_LINKS = [
  { href: BRAND.callHref, label: "Book a free call", note: "15 minutes with Nate. No pressure." },
  { href: "/free-listing-reel", label: "Free listing reel", note: "Tampa Bay agents: a free 30-second reel of your next listing." },
  { href: "/work", label: "See our work", note: "Listing films, events and brand videos." },
] as const;

const MORE_LINKS = [
  { href: "/instagram-audit", label: "Free 5-point Instagram audit" },
  { href: "/pricing", label: "Real estate prices" },
  { href: "/content-package", label: "Monthly content for local businesses" },
  { href: "/events", label: "Event photo and video" },
  { href: "/referral", label: "Refer a business" },
] as const;

const sms = BRAND.phoneHref.replace(/^tel:/, "sms:");

export default function LinksPage() {
  return (
    <section className="gutter mx-auto max-w-xl pt-32 pb-24 sm:pt-40" aria-labelledby="links-title">
      <p className="label text-accent-300">{BRAND.instagramHandle}</p>
      <h1 id="links-title" className="mt-4 font-display text-[clamp(2.25rem,9vw,3.5rem)] text-bone-50">
        {BRAND.name}
      </h1>
      <p className="mt-3 text-[16px] leading-relaxed text-mist-300">Photo, video and social content in Tampa Bay and Washington, DC.</p>

      <ul className="mt-10 space-y-4">
        {MAIN_LINKS.map((l, i) => (
          <li key={l.href}>
            <TransitionLink
              href={l.href}
              className={
                i === 0
                  ? "group flex min-h-20 items-center justify-between gap-4 rounded-2xl bg-accent-300 px-6 py-4 text-ink-950 transition-colors hover:bg-bone-50"
                  : "group flex min-h-20 items-center justify-between gap-4 rounded-2xl border border-white/15 px-6 py-4 text-bone-50 transition-colors hover:border-accent-300"
              }
            >
              <span>
                <span className="block text-[18px] font-bold tracking-tight">{l.label}</span>
                <span className={i === 0 ? "mt-0.5 block text-[14px] text-ink-950/75" : "mt-0.5 block text-[14px] text-mist-400"}>{l.note}</span>
              </span>
              <ArrowUpRight className="size-5 shrink-0 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
            </TransitionLink>
          </li>
        ))}
      </ul>

      <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
        {MORE_LINKS.map((l) => (
          <li key={l.href}>
            <TransitionLink href={l.href} className="flex min-h-14 items-center justify-between gap-4 py-3 text-[16px] text-mist-200 hover:text-bone-50">
              {l.label}
              <ArrowUpRight className="size-4 shrink-0 text-mist-500" aria-hidden />
            </TransitionLink>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid grid-cols-2 gap-3">
        <a href={BRAND.phoneHref} className="flex h-14 items-center justify-center gap-2 rounded-full border border-white/15 text-[15px] font-semibold text-bone-50 hover:border-accent-300">
          <Phone className="size-4" aria-hidden /> Call
        </a>
        <a href={sms} className="flex h-14 items-center justify-center gap-2 rounded-full border border-white/15 text-[15px] font-semibold text-bone-50 hover:border-accent-300">
          <MessageSquare className="size-4" aria-hidden /> Text
        </a>
      </div>
      <p className="mt-4 text-center text-[14px] text-mist-500">
        {BRAND.phone} · {BRAND.hours}
      </p>
    </section>
  );
}
