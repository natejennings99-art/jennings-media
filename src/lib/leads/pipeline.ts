/**
 * Copies a Jennings Media client lead into Nate's shared lead tracker: the /pipeline page on
 * the Tampa Maids site (POST /api/pipeline/inbound, x-report-key header). deliver.ts calls it
 * after the response, only when PIPELINE_INBOUND_URL and REPORT_KEY are both set. It never
 * throws: the lead is already in the database, log and email, so a failed copy is only logged.
 * No "server-only" import so tests can run it; the key is passed in, never read here.
 */
export type TrackerLead = { name: string; email: string; phone: string | null; company: string | null; need: string; message: string; source_path: string };

export function trackerBody(lead: TrackerLead) {
  return {
    name: lead.name,
    email: lead.email || "",
    phone: lead.phone ?? "",
    company: lead.company ?? "",
    type: lead.need,
    source: `jennings-media.com${lead.source_path}`,
    note: lead.message.slice(0, 1000),
  };
}

export async function copyLeadToTracker(lead: TrackerLead, url: string, key: string, post: typeof fetch = fetch): Promise<boolean> {
  try {
    const res = await post(url, {
      method: "POST",
      headers: { "content-type": "application/json", "x-report-key": key },
      body: JSON.stringify(trackerBody(lead)),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`[pipeline] Copy to the lead tracker failed: HTTP ${res.status}. The lead is still saved here.`);
    return res.ok;
  } catch (error) {
    console.error("[pipeline] Copy to the lead tracker failed:", error instanceof Error ? error.message : error, "The lead is still saved here.");
    return false;
  }
}
