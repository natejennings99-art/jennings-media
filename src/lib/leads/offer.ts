import "server-only";
import { adminNewLead } from "@/lib/email/templates";
import { features } from "@/lib/env";
import { LEAD_OFFERS } from "@/lib/content/lead-offers";
import { fieldErrorsOf, looksLikeBot, offerSchema } from "./schemas";
import { attributionLines, parseAttribution } from "./attribution";
import { RATE_LIMIT_MESSAGE, adminLeadUrl, leadIp, notifyAfterResponse, overLimit, saveContactLead } from "./deliver";
import type { ActionResult } from "@/lib/types";

export type OfferResult = ActionResult<{ name: string; delivered?: boolean }>;

/**
 * The short request forms (Instagram audit, referral, the two bundles), end to end:
 * validate → rate-limit → save to contact_leads (source = the offer's page, need = the offer)
 * → email Nate. `delivered` is false only when the lead reached neither the database nor an
 * email; the form then shows the one-tap text/email hand-off.
 */
export async function submitOfferRequest(raw: Record<string, unknown>): Promise<OfferResult> {
  const parsed = offerSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "A few details need attention.", fieldErrors: fieldErrorsOf(parsed.error) };
  const d = parsed.data;
  const offer = LEAD_OFFERS[d.offer];
  const first = d.name.split(" ")[0];
  if (looksLikeBot(d)) return { ok: true, data: { name: first } };

  const { ip, ipHash } = await leadIp();
  if (await overLimit(`offer-${offer.key}`, ip, ipHash, "contact_leads")) return { ok: false, error: RATE_LIMIT_MESSAGE };

  const attribution = parseAttribution(raw);
  const message = [
    `${offer.need}: request`,
    `${offer.detail.label}: ${d.detail}`,
    d.second && "second" in offer ? `${offer.second.label.replace(/ \(optional\)$/, "")}: ${d.second}` : null,
    d.business ? `Business: ${d.business}` : null,
    d.phone ? `Phone: ${d.phone}` : null,
    d.note ? `Note: ${d.note}` : null,
  ]
    .filter(Boolean)
    .join("\n");
  const { id, saved } = await saveContactLead(
    { name: d.name, company: d.business, email: d.email ?? "", phone: d.phone, need: offer.need, services: [], budget: null, message, source_path: offer.path },
    ipHash,
    attribution
  );

  const fallback = d.email ? `mailto:${d.email}` : `tel:${(d.phone ?? "").replace(/[^\d+]/g, "")}`;
  notifyAfterResponse(
    "admin_new_lead",
    (brand) =>
      adminNewLead(brand, {
        name: d.name,
        email: d.email ?? "no email given",
        phone: d.phone,
        company: d.business,
        reason: offer.key.replace(/-/g, "_"),
        message: [message, ...attributionLines(attribution)].join("\n"),
        adminUrl: adminLeadUrl(id, fallback),
      }),
    { replyTo: d.email }
  );

  return { ok: true, data: { name: first, delivered: saved || features.email } };
}
