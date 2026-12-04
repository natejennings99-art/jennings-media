/**
 * Prints the weekly lead report as plain text: leads by source and by form.
 *
 *   npm run report:leads                      last 7 days, from the database
 *   npm run report:leads -- --days 14         a different window
 *   npm run report:leads -- --log render.txt  count "[lead]" lines from a saved server log
 *
 * It only reads. Without the database keys it says so plainly and exits cleanly (code 0).
 * Keys come from the environment, or from .env.local if that file exists; they are never
 * printed.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { NO_DATABASE_MESSAGE, buildReport, leadFromRow, leadsFromLog, type ReportLead } from "../src/lib/leads/report";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
}

function envFromFile(): Record<string, string> {
  const file = join(process.cwd(), ".env.local");
  if (!existsSync(file)) return {};
  const out: Record<string, string> = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

async function fetchRows(url: string, key: string, table: string, columns: string[], sinceIso: string): Promise<Record<string, unknown>[]> {
  const get = (cols: string[]) =>
    fetch(`${url.replace(/\/$/, "")}/rest/v1/${table}?select=${cols.join(",")}&created_at=gte.${encodeURIComponent(sinceIso)}&order=created_at.desc&limit=5000`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
  let res = await get(columns);
  // A database without the attribution column (migration 20261203000100) answers 400: ask again without it.
  if (res.status === 400 && columns.includes("attribution")) res = await get(columns.filter((c) => c !== "attribution"));
  if (!res.ok) throw new Error(`${table}: the database answered ${res.status}`);
  return (await res.json()) as Record<string, unknown>[];
}

async function main() {
  const days = Math.min(Math.max(Number(arg("days")) || 7, 1), 365);
  const until = new Date();
  const since = new Date(until.getTime() - days * 86_400_000);
  const window = { sinceIso: since.toISOString(), untilIso: until.toISOString(), days };

  const logFile = arg("log");
  if (logFile) {
    if (!existsSync(logFile)) {
      console.log(`Could not find the log file "${logFile}". Nothing was counted.`);
      return;
    }
    const leads = leadsFromLog(readFileSync(logFile, "utf8"));
    console.log(buildReport(leads, { ...window, dataNote: `"[lead]" lines in ${logFile} (${leads.length} found in the whole file)` }));
    return;
  }

  const env = { ...envFromFile(), ...process.env } as Record<string, string | undefined>;
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.log(NO_DATABASE_MESSAGE);
    return;
  }

  try {
    const [leads, creators] = await Promise.all([
      fetchRows(url, key, "contact_leads", ["created_at", "source_path", "message", "attribution"], window.sinceIso),
      fetchRows(url, key, "creator_applicants", ["created_at", "source_path", "notes", "attribution"], window.sinceIso).catch(() => []),
    ]);
    const all: ReportLead[] = [...leads.map((r) => leadFromRow(r)), ...creators.map((r) => leadFromRow(r, "/join"))];
    console.log(buildReport(all, { ...window, dataNote: "database (contact_leads and creator_applicants)" }));
  } catch (error) {
    console.log("Jennings Media: weekly lead report\n");
    console.log(`The database keys are set, but it could not be read: ${error instanceof Error ? error.message : "unknown error"}.`);
    console.log("Nothing was counted. Check the keys in Render, or use --log with a saved server log.");
  }
}

main().catch((error) => {
  // Last resort: still a plain sentence, not a stack trace.
  console.log(`The weekly lead report could not run: ${error instanceof Error ? error.message : "unknown error"}.`);
});
