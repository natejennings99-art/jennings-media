import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import nodemailer, { type Transporter } from "nodemailer";
import { Resend } from "resend";
import { features, serverEnv } from "@/lib/env";
import type { EmailContent } from "./templates";

export interface SendResult {
  status: "sent" | "failed" | "skipped";
  provider: "resend" | "smtp" | "dev-outbox";
  id?: string;
  error?: string;
}

let resend: Resend | null = null;
let smtp: Transporter | null = null;

/**
 * Sends a transactional email through Resend, or through SMTP (e.g. Gmail with an app
 * password) when RESEND_API_KEY is absent but SMTP_HOST/PORT/USER/PASS are set. With neither
 * (local dev), emails are written to ./.outbox as HTML files so every template can be previewed.
 */
export async function sendEmail(to: string | string[], content: EmailContent, opts: { replyTo?: string | null; tags?: Record<string, string> } = {}): Promise<SendResult> {
  const recipients = (Array.isArray(to) ? to : [to]).filter(Boolean);
  if (recipients.length === 0) return { status: "skipped", provider: serverEnv.resendApiKey || !serverEnv.smtp ? "resend" : "smtp", error: "No recipient" };

  if (!features.email) {
    if (process.env.NODE_ENV === "production") {
      console.warn(`[email] No email transport (RESEND_API_KEY or SMTP_*) — skipped "${content.subject}"`);
      return { status: "skipped", provider: "resend", error: "No email transport configured (RESEND_API_KEY or SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS)" };
    }
    try {
      const dir = join(process.cwd(), ".outbox");
      await mkdir(dir, { recursive: true });
      const file = `${new Date().toISOString().replace(/[:.]/g, "-")}-${content.subject.replace(/[^a-z0-9]+/gi, "-").slice(0, 60)}.html`;
      await writeFile(join(dir, file), `<!-- To: ${recipients.join(", ")} -->\n${content.html}`);
      console.info(`[email:dev] "${content.subject}" → ${recipients.join(", ")} (.outbox/${file})`);
      return { status: "sent", provider: "dev-outbox", id: file };
    } catch (error) {
      return { status: "failed", provider: "dev-outbox", error: String(error) };
    }
  }

  if (!serverEnv.resendApiKey) return sendSmtp(recipients, content, opts);

  try {
    resend ??= new Resend(serverEnv.resendApiKey);
    const { data, error } = await resend.emails.send({
      from: serverEnv.emailFrom,
      to: recipients,
      subject: content.subject,
      html: content.html,
      text: content.text,
      ...(opts.replyTo ? { replyTo: opts.replyTo } : {}),
      ...(opts.tags ? { tags: Object.entries(opts.tags).map(([name, value]) => ({ name, value })) } : {}),
    });
    if (error) return { status: "failed", provider: "resend", error: error.message };
    return { status: "sent", provider: "resend", id: data?.id };
  } catch (error) {
    return { status: "failed", provider: "resend", error: error instanceof Error ? error.message : String(error) };
  }
}

async function sendSmtp(recipients: string[], content: EmailContent, opts: { replyTo?: string | null }): Promise<SendResult> {
  const config = serverEnv.smtp;
  if (!config) return { status: "skipped", provider: "smtp", error: "SMTP not configured" };
  try {
    smtp ??= nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      requireTLS: config.port === 587,
      auth: { user: config.user, pass: config.pass },
      // Runs after the response is sent, but never let a dead server hang the worker.
      connectionTimeout: 15_000,
      greetingTimeout: 15_000,
      socketTimeout: 30_000,
    });
    const info = await smtp.sendMail({
      from: config.from,
      to: recipients,
      subject: content.subject,
      html: content.html,
      text: content.text,
      ...(opts.replyTo ? { replyTo: opts.replyTo } : {}),
    });
    const rejected = (info.rejected ?? []).map(String);
    if (rejected.length && rejected.length >= recipients.length) return { status: "failed", provider: "smtp", error: `Rejected: ${rejected.join(", ")}` };
    if (rejected.length) console.warn(`[email] SMTP rejected some recipients of "${content.subject}": ${rejected.join(", ")}`);
    return { status: "sent", provider: "smtp", id: info.messageId };
  } catch (error) {
    return { status: "failed", provider: "smtp", error: error instanceof Error ? error.message : String(error) };
  }
}
