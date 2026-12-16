"use server";

import { submitOfferRequest, type OfferResult } from "@/lib/leads/offer";

/** Server Action behind OfferForm (Instagram audit, referral and the bundle pages). */
export async function submitOffer(_: unknown, form: FormData): Promise<OfferResult> {
  return submitOfferRequest(Object.fromEntries(form));
}
