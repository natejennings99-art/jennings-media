"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, MessageSquare, Phone } from "lucide-react";
import { TransitionLink } from "@/components/experience/transition";
import { BRAND } from "@/lib/brand";
import { REAL_ESTATE_PATH } from "@/lib/content/real-estate-cta";
import { cn } from "@/lib/utils";

const smsHref = BRAND.phoneHref.replace(/^tel:/, "sms:");

/** Persistent phone bar: "Start a project" ("Book a shoot" on real estate pages, "Book a call" on the call and industry pages, "Claim free reel" on the free-reel pages) plus one-tap call and text. Shown after the hero (right away on real estate pages), hidden near the footer. */
export function MobileCta() {
  // On the free-reel pages the bar jumps to that page's form instead of /contact.
  const path = usePathname();
  const reel = path === "/test-reel" || path === "/free-listing-reel";
  // Pages with their own form: the bar scrolls to it instead of leaving for /contact.
  const bookCall = { href: "#book", label: "Book a call" };
  const onPage = path?.startsWith("/industries/") ? bookCall : ({ "/join": { href: "#apply", label: "Apply now" }, "/content-package": bookCall, "/book-a-call": bookCall } as Record<string, { href: string; label: string }>)[path ?? ""];
  // Real estate landings: the bar books a shoot and shows from the first paint, so the price-led
  // pages always have a tap target in reach.
  const realEstate = REAL_ESTATE_PATH.test(path ?? "");
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    // A page can mark its own hero buttons with data-hero-cta. While they are on screen the bar
    // stays down: on /real-estate at 375px it sat on top of "Tampa Bay agents: first reel free"
    // and repeated the "Book a shoot" button right above it.
    let heroOnScreen = false;
    const onScroll = () => {
      const nearEnd = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - window.innerHeight * 1.2;
      setVisible((realEstate || window.scrollY > window.innerHeight * 0.8) && !nearEnd && !heroOnScreen);
    };
    const hero = document.querySelector("[data-hero-cta]");
    const io =
      hero && "IntersectionObserver" in window
        ? new IntersectionObserver(([e]) => {
            heroOnScreen = e.isIntersecting;
            onScroll();
          })
        : null;
    if (hero && io) {
      heroOnScreen = hero.getBoundingClientRect().top < window.innerHeight && hero.getBoundingClientRect().bottom > 0;
      io.observe(hero);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
    };
  }, [realEstate, path]);
  const pill = "flex h-14 min-w-0 flex-1 items-center justify-between rounded-full bg-accent-300 pr-2 pl-6 text-[14px] font-semibold tracking-wide text-ink-950 uppercase shadow-[0_20px_50px_-15px_rgb(0_0_0/0.8)]";
  const arrow = (
    <span className="grid size-10 place-items-center rounded-full bg-ink-950 text-bone-50">
      <ArrowUpRight className="size-4" />
    </span>
  );
  const round = "grid size-14 shrink-0 place-items-center rounded-full bg-ink-950/90 text-bone-50 ring-1 ring-white/15 backdrop-blur shadow-[0_20px_50px_-15px_rgb(0_0_0/0.8)]";
  return (
    <div
      className={cn("fixed inset-x-4 z-30 flex gap-2 transition-all duration-500 ease-(--ease-expo) md:hidden", visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-24 opacity-0")}
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      {reel ? (
        <a href="#claim" className={pill}>
          Claim free reel
          {arrow}
        </a>
      ) : realEstate ? (
        <TransitionLink href="/book" className={pill}>
          Book a shoot
          {arrow}
        </TransitionLink>
      ) : onPage ? (
        <a href={onPage.href} className={pill}>
          {onPage.label}
          {arrow}
        </a>
      ) : (
        <TransitionLink href="/contact" className={pill}>
          Start a project
          {arrow}
        </TransitionLink>
      )}
      <a href={BRAND.phoneHref} className={round} aria-label={`Call ${BRAND.phone}`}>
        <Phone className="size-5" />
      </a>
      <a href={smsHref} className={round} aria-label={`Text ${BRAND.phone}`}>
        <MessageSquare className="size-5" />
      </a>
    </div>
  );
}
