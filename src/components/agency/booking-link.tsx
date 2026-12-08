import { CalendarClock, ArrowUpRight } from "lucide-react";
import { env } from "@/lib/env";
import { showPlaceholders } from "@/lib/content/offers";
import { cn } from "@/lib/utils";

/**
 * "Pick a time yourself" button for the free 15-minute call. The link is NEXT_PUBLIC_BOOKING_URL
 * (a Google Calendar appointment page or Calendly). Until it is set, the live site shows nothing
 * here and the call-back form does the job; while working on the site a dashed note says what to add.
 */
export function BookingLink({ className, label = "Pick a time on Nate's calendar" }: { className?: string; label?: string }) {
  if (env.bookingUrl) {
    return (
      <a
        href={env.bookingUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="cta"
        className={cn("group inline-flex h-14 items-center gap-3 rounded-full border border-white/20 pr-2 pl-6 text-[14px] font-semibold text-bone-50 transition-colors hover:border-accent-300 hover:text-accent-300", className)}
      >
        <CalendarClock className="size-5" aria-hidden />
        {label}
        <span className="grid size-10 place-items-center rounded-full bg-white/10 transition-transform duration-500 group-hover:rotate-45">
          <ArrowUpRight className="size-4" aria-hidden />
        </span>
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }
  if (!showPlaceholders()) return null;
  return (
    <div className={cn("rounded-2xl border border-dashed border-accent-300/50 p-5 text-[14px] leading-snug text-mist-400", className)} data-placeholder="booking-link">
      <p className="label mb-2 text-accent-300">[ADD BOOKING LINK]</p>
      <p>A &ldquo;Pick a time&rdquo; button goes here. Make a free 15-minute booking page (Google Calendar or Calendly) and put its link in Render as NEXT_PUBLIC_BOOKING_URL. Steps: docs/booking-link.md.</p>
      <p className="mt-2 text-[12px] text-mist-600">Only you see this box. It is hidden on the live site.</p>
    </div>
  );
}
