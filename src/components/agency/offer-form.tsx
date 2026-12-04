"use client";

import { FormFeedback } from "@/components/agency/form-feedback";
import { useActionState, useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { submitOffer } from "@/app/(marketing)/offer-actions";
import { AttributionFields } from "@/components/analytics/attribution";
import { FormBackup } from "@/components/agency/form-backup";
import { LeadHandoff } from "@/components/agency/lead-handoff";
import { LEAD_OFFERS, type LeadOffer, type LeadOfferKey } from "@/lib/content/lead-offers";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { ActionResult } from "@/lib/types";
import { field } from "./inquiry-form";

const KEYS = ["name", "phone", "email", "business", "detail", "second", "note"] as const;

/**
 * One short form for the small offers: name, phone or email, and the offer's own question.
 * Which offer it is comes from `offer` (see lib/content/lead-offers.ts).
 */
export function OfferForm({ offer: key }: { offer: LeadOfferKey }) {
  const offer: LeadOffer = LEAD_OFFERS[key];
  const [startedAt] = useState(() => Date.now());
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [state, action, pending] = useActionState<ActionResult<{ name: string; delivered?: boolean }> | null, FormData>(async (prev, form) => {
    setDraft(Object.fromEntries(KEYS.map((k) => [k, String(form.get(k) ?? "").slice(0, 1000)])));
    const res = await submitOffer(prev, form);
    if (res.ok) track("contact_submit", { form: key.replace(/-/g, "_"), page: offer.path });
    return res;
  }, null);
  const err = (k: string) => (state && !state.ok ? state.fieldErrors?.[k] : undefined);
  const id = (k: string) => `offer-${key}-${k}`;

  if (state?.ok) {
    return (
      <div className="flex min-h-[18rem] flex-col justify-center" role="status">
        <FormFeedback state={state} />
        <span className="grid size-16 place-items-center rounded-full bg-accent-300 text-ink-950">
          <Check className="size-8" strokeWidth={2.5} />
        </span>
        <p className="mt-8 font-display text-[clamp(2.25rem,5vw,4rem)] break-words text-bone-50">Got it, {state.data.name}.</p>
        <p className="mt-4 max-w-md text-[17px] leading-relaxed text-mist-300">{offer.thanks}</p>
        {state.data.delivered === false ? (
          <LeadHandoff subject={`${offer.need}: ${draft.detail || draft.name}`} lines={KEYS.map((k) => draft[k] && `${k}: ${draft[k]}`)} />
        ) : (
          <FormBackup className="mt-6" />
        )}
      </div>
    );
  }

  const input = (f: { name: (typeof KEYS)[number]; label: string; auto?: string; type?: string; inputMode?: "tel" | "email"; placeholder?: string; required?: boolean }) => (
    <div key={f.name}>
      <label htmlFor={id(f.name)} className="label text-mist-500">
        {f.label}
      </label>
      <input
        id={id(f.name)}
        name={f.name}
        type={f.type ?? "text"}
        inputMode={f.inputMode}
        autoComplete={f.auto ?? "off"}
        placeholder={f.placeholder}
        defaultValue={draft[f.name]}
        className={field}
        aria-invalid={Boolean(err(f.name))}
        aria-describedby={err(f.name) ? `${id(f.name)}-error` : undefined}
        required={f.required}
      />
      {err(f.name) && (
        <p id={`${id(f.name)}-error`} className="mt-2 text-[13px] text-red-300">
          {err(f.name)}
        </p>
      )}
    </div>
  );

  return (
    <form action={action} className="space-y-8" noValidate>
      <input type="hidden" name="startedAt" value={startedAt} />
      <input type="hidden" name="offer" value={key} />
      <AttributionFields />
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Leave empty <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-x-10 gap-y-2 sm:grid-cols-2">
        {input({ name: "name", label: "Your name", auto: "name", required: true })}
        {input({ name: "detail", label: offer.detail.label, placeholder: offer.detail.placeholder, required: true })}
        {input({ name: "phone", label: "Mobile", auto: "tel", type: "tel", inputMode: "tel" })}
        {input({ name: "email", label: "Email", auto: "email", type: "email", inputMode: "email" })}
        {offer.second && input({ name: "second", label: offer.second.label, placeholder: offer.second.placeholder, required: Boolean(offer.second.required) })}
        {input({ name: "business", label: offer.businessLabel, auto: "organization" })}
      </div>
      <p className="-mt-4 text-[13px] text-mist-500">A phone number or an email is enough. You do not need both.</p>

      <div>
        <label htmlFor={id("note")} className="label text-mist-500">
          {offer.noteLabel}
        </label>
        <textarea id={id("note")} name="note" rows={2} maxLength={1000} defaultValue={draft.note} className={cn(field, "resize-none")} aria-invalid={Boolean(err("note"))} />
        {err("note") && <p className="mt-2 text-[13px] text-red-300">{err("note")}</p>}
      </div>

      {state && !state.ok && <p className="text-[14px] text-red-300">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        data-cursor="cta"
        className="group inline-flex h-16 w-full items-center justify-between gap-4 rounded-full bg-accent-300 pr-2 pl-8 text-[15px] font-bold tracking-[0.08em] text-ink-950 uppercase transition-colors hover:bg-bone-50 disabled:opacity-60 sm:w-auto sm:justify-start"
      >
        {pending ? "Sending…" : offer.button}
        <span className="grid size-12 place-items-center rounded-full bg-ink-950 text-bone-50 transition-transform duration-500 group-hover:rotate-45">
          <ArrowUpRight className="size-5" />
        </span>
      </button>
      <FormFeedback state={state} />
      <FormBackup failed={Boolean(state && !state.ok && !state.fieldErrors)} />
    </form>
  );
}
