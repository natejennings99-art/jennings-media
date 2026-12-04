import "server-only";
import { adminCreatorApplicant } from "@/lib/email/templates";
import { env, features } from "@/lib/env";
import { DISCIPLINE_LABELS, creatorSchema, fieldErrorsOf, looksLikeBot } from "./schemas";
import { RATE_LIMIT_MESSAGE, leadIp, notifyAfterResponse, overLimit, saveRow } from "./deliver";
import { attributionLines, hasAttribution, parseAttribution } from "./attribution";
import type { ActionResult } from "@/lib/types";

/** Fallback for a database without the `areas` column: keep the answer at the top of the notes. */
export const withAreasInNotes = (areas: string, notes: string | null) => [`Areas covered: ${areas}`, notes].filter(Boolean).join("\n\n");

export type CreatorResult = ActionResult<{ name: string; delivered?: boolean }>;

/**
 * /join (and POST /api/join): a photographer or videographer applies to the creator network.
 * validate → rate-limit → insert into creator_applicants (status 'applied') → email Nate.
 */
export async function submitCreatorApplication(raw: Record<string, unknown>): Promise<CreatorResult> {
  const parsed = creatorSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "A few details need attention.", fieldErrors: fieldErrorsOf(parsed.error) };
  const d = parsed.data;
  const first = d.name.split(" ")[0];
  if (looksLikeBot(d)) return { ok: true, data: { name: first } };

  const { ip, ipHash } = await leadIp();
  if (await overLimit("join", ip, ipHash, "creator_applicants", 3)) return { ok: false, error: RATE_LIMIT_MESSAGE };

  const availability = [d.availability.join(", "), d.availability_notes].filter(Boolean).join(" — ") || null;
  const row = {
    name: d.name,
    email: d.email,
    phone: d.phone,
    discipline: d.discipline,
    portfolio_url: d.portfolio_url,
    gear: d.gear,
    day_rate: d.day_rate,
    availability,
    notes: d.notes,
    status: "applied",
    source_path: "/join",
    ip_hash: ipHash,
  };
  const attribution = parseAttribution(raw);
  const cameFrom = attributionLines(attribution).join("\n");
  let { id, saved } = await saveRow("creator_applicants", { ...row, areas: d.areas, ...(hasAttribution(attribution) ? { attribution } : {}) }, "/join");
  // The `attribution` column comes from migration 20261203000100. Without it the insert
  // above fails, so save again with where they came from written under the notes.
  const notesWithSource = [d.notes, cameFrom].filter(Boolean).join("\n\n") || null;
  if (!saved && features.supabaseAdmin && hasAttribution(attribution)) {
    ({ id, saved } = await saveRow("creator_applicants", { ...row, areas: d.areas, notes: notesWithSource }, "/join"));
  }
  // The `areas` column comes from a later migration (20261114000100). If the database doesn't
  // have it yet the insert above fails, so save again with the areas written into the notes:
  // the application still lands in Admin → Creators instead of only in the server log.
  if (!saved && features.supabaseAdmin) {
    ({ id, saved } = await saveRow("creator_applicants", { ...row, notes: withAreasInNotes(d.areas, notesWithSource) }, "/join"));
  }

  notifyAfterResponse(
    "admin_creator_applicant",
    (brand) =>
      adminCreatorApplicant(brand, {
        name: d.name,
        email: d.email,
        phone: d.phone,
        discipline: DISCIPLINE_LABELS[d.discipline],
        portfolioUrl: d.portfolio_url,
        gear: d.gear,
        areas: d.areas,
        dayRate: `$${d.day_rate.toLocaleString("en-US")}/day`,
        availability,
        notes: notesWithSource,
        adminUrl: id ? `${env.siteUrl}/admin/creators?focus=${id}` : `mailto:${d.email}`,
      }),
    { replyTo: d.email }
  );

  return { ok: true, data: { name: first, delivered: saved || features.email } };
}
