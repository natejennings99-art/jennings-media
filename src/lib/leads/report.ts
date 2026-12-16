/**
 * Weekly lead report as plain text tables (by source, by form). Pure functions: the CLI in
 * scripts/weekly-lead-report.ts feeds them rows from the database, or "[lead]" lines from a
 * saved server log when the database is not connected.
 */
import { attributionOf, leadSource, type Attribution } from "./attribution";

export type ReportLead = { created_at: string; form: string; attribution: Attribution };

/** A contact_leads / creator_applicants row → the three things the report needs. */
export function leadFromRow(row: { created_at?: string | null; source_path?: string | null; attribution?: unknown; message?: string | null; notes?: string | null }, fallbackForm = "Not recorded"): ReportLead {
  return { created_at: row.created_at ?? "", form: row.source_path || fallbackForm, attribution: attributionOf({ attribution: row.attribution, message: row.message ?? row.notes ?? "" }) };
}

/** Pulls leads out of server log text: every line that contains `[lead] {json}`. Bad lines are skipped. */
export function leadsFromLog(text: string): ReportLead[] {
  const out: ReportLead[] = [];
  for (const line of text.split(/\r?\n/)) {
    const at = line.indexOf("[lead] {");
    if (at === -1) continue;
    try {
      const j = JSON.parse(line.slice(at + 7)) as Record<string, unknown>;
      const form = typeof j.source === "string" ? j.source : typeof j.source_path === "string" ? j.source_path : j.kind === "shoot_request" ? "/book" : "Not recorded";
      out.push({ created_at: typeof j.at === "string" ? j.at : "", form, attribution: attributionOf({ attribution: j.attribution, message: typeof j.message === "string" ? j.message : "" }) });
    } catch {
      // not a lead line we can read
    }
  }
  return out;
}

export function inWindow(leads: ReportLead[], sinceIso: string, untilIso: string) {
  return leads.filter((l) => l.created_at >= sinceIso && l.created_at < untilIso);
}

export function countBy(leads: ReportLead[], key: (l: ReportLead) => string): [string, number][] {
  const counts = new Map<string, number>();
  for (const l of leads) counts.set(key(l), (counts.get(key(l)) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** A two-column plain text table. No lines, colours or charts: it has to paste into a text or an email. */
export function textTable(title: string, heading: string, rows: [string, number][]): string {
  const body = rows.length ? rows : [["(none)", 0] as [string, number]];
  const width = Math.max(heading.length, ...body.map(([k]) => k.length));
  const line = (a: string, b: string) => `${a.padEnd(width)}  ${b.padStart(5)}`;
  return [title, line(heading, "Leads"), line("-".repeat(width), "-----"), ...body.map(([k, n]) => line(k, String(n)))].join("\n");
}

export function buildReport(leads: ReportLead[], opts: { sinceIso: string; untilIso: string; days: number; dataNote: string }): string {
  const week = inWindow(leads, opts.sinceIso, opts.untilIso);
  return [
    "Jennings Media: weekly lead report",
    `Window: ${opts.sinceIso.slice(0, 10)} to ${opts.untilIso.slice(0, 10)} (${opts.days} days)`,
    `Data: ${opts.dataNote}`,
    "",
    `Total leads: ${week.length}`,
    "",
    textTable("By source (where they came from)", "Source", countBy(week, (l) => leadSource(l.attribution))),
    "",
    textTable("By form (the page they filled in)", "Form", countBy(week, (l) => l.form)),
    "",
  ].join("\n");
}

/** What the script prints when there is nothing to read from. Says so plainly; never throws. */
export const NO_DATABASE_MESSAGE = [
  "Jennings Media: weekly lead report",
  "",
  "The database is not connected, so there are no saved leads to count.",
  "(NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY are not set where this script runs.)",
  "",
  "Until it is connected, every lead is written to the server log as a \"[lead]\" line.",
  "To count those instead: Render -> jennings-media -> Logs -> copy the week into a text file, then run",
  "  npm run report:leads -- --log path/to/that-file.txt",
  "",
  "Setup steps for the database are in JM-SETUP.md, section 1.",
  "",
].join("\n");
