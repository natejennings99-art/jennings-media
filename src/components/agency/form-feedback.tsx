"use client";

import { useEffect, useRef } from "react";

type State = { ok: true } | { ok: false; error: string; fieldErrors?: Record<string, string> } | null;

/**
 * Makes sure a phone visitor sees what happened after tapping the submit button.
 *
 * Found on a 375px screen (Dec 2026): the forms are taller than the screen, so after a
 * submit the error messages were above the fold (the button looked like it did nothing),
 * and after a success the page collapsed and left the thank-you message off screen.
 *
 *  - Field errors: lists them right here (under the button), then scrolls to and focuses the
 *    first field that needs fixing.
 *  - Success: scrolls the thank-you message (this component's parent) to the top of the screen.
 */
export function FormFeedback({ state }: { state: State }) {
  const ref = useRef<HTMLDivElement>(null);
  const fieldErrors = state && !state.ok ? state.fieldErrors : undefined;
  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!state || !parent) return;
    const smooth = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (state.ok) {
      parent.style.scrollMarginTop = "7rem";
      parent.scrollIntoView({ block: "start", behavior: smooth });
      return;
    }
    const first = parent.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (first) {
      first.scrollIntoView({ block: "center", behavior: smooth });
      first.focus({ preventScroll: true });
    }
  }, [state]);
  const messages = fieldErrors ? [...new Set(Object.values(fieldErrors))] : [];
  return (
    <div ref={ref} data-form-feedback>
      {messages.length > 0 && (
        <div role="alert" className="rounded-xl border border-red-400/40 px-4 py-3 text-[14px] leading-relaxed text-red-200">
          <p className="font-semibold">Not sent yet. Please fix:</p>
          <ul className="mt-1 list-disc pl-5">
            {messages.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
