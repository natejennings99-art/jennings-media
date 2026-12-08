import { BRAND } from "@/lib/brand";
/**
 * Centralised environment access. Public values (NEXT_PUBLIC_*) are inlined at
 * build time; everything else is server-only.
 */
export const env = {
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    process.env.RENDER_EXTERNAL_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, ""),
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabasePublishableKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  stripePublishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "",
  gaId: process.env.NEXT_PUBLIC_GA4_ID || "",
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
  googleAdsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "",
  googleAdsBookingLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_BOOKING_LABEL || "",
  /**
   * Self-serve booking page for the free 15-minute call (Google Calendar appointment schedule or
   * Calendly), e.g. https://calendar.app.google/… or https://calendly.com/…/15min. Empty = not set
   * up yet: the "Pick a time" button is hidden and the call-back form does the job alone.
   */
  bookingUrl: /^https:\/\//.test(process.env.NEXT_PUBLIC_BOOKING_URL || "") ? process.env.NEXT_PUBLIC_BOOKING_URL! : "",
};

/** Server-only secrets. Never import this object into a Client Component. */
export const serverEnv = {
  get supabaseSecretKey() {
    return process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  },
  get stripeSecretKey() {
    return process.env.STRIPE_SECRET_KEY || "";
  },
  get stripeWebhookSecret() {
    return process.env.STRIPE_WEBHOOK_SECRET || "";
  },
  get resendApiKey() {
    return process.env.RESEND_API_KEY || "";
  },
  get emailFrom() {
    return process.env.EMAIL_FROM || `${BRAND.name} <onboarding@resend.dev>`;
  },
  /**
   * SMTP fallback (e.g. Gmail with an app password), used only when RESEND_API_KEY is absent.
   * Null unless SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS are all set. Port 465 = TLS,
   * 587 = STARTTLS. SMTP_FROM is optional; it defaults to the brand name at SMTP_USER.
   */
  get smtp() {
    const host = (process.env.SMTP_HOST || "").trim();
    const port = Number((process.env.SMTP_PORT || "").trim());
    const user = (process.env.SMTP_USER || "").trim();
    let pass = process.env.SMTP_PASS || "";
    // Google shows app passwords as "abcd efgh ijkl mnop"; the spaces are display-only.
    if (/(^|\.)(gmail|googlemail|google)\.com$/i.test(host)) pass = pass.replace(/\s+/g, "");
    if (!host || !Number.isInteger(port) || port <= 0 || !user || !pass) return null;
    const from = (process.env.SMTP_FROM || "").trim() || { name: BRAND.name, address: user };
    return { host, port, user, pass, from };
  },
  get adminNotificationEmails() {
    return (process.env.ADMIN_NOTIFICATION_EMAILS || "")
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean);
  },
  get adminBootstrapEmails() {
    return (process.env.ADMIN_BOOTSTRAP_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
  },
  get cronSecret() {
    return process.env.CRON_SECRET || "";
  },
  /** Shared secret for the read-only GET /api/stats report (sent as the x-report-key header). */
  get reportKey() {
    return process.env.REPORT_KEY || "";
  },
  /**
   * Where to copy each client lead into Nate's shared lead tracker (the Tampa Maids site's
   * /pipeline), e.g. https://tampamaidscleaning.com/api/pipeline/inbound. Sent with REPORT_KEY
   * as x-report-key. Off unless both are set.
   */
  get pipelineInboundUrl() {
    const u = (process.env.PIPELINE_INBOUND_URL || "").trim();
    return /^https?:\/\//.test(u) ? u : "";
  },
  get googleMapsApiKey() {
    return process.env.GOOGLE_MAPS_API_KEY || "";
  },
  get twilioConfigured() {
    return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER);
  },
  get showSampleContent() {
    // Fictional demo content is opt-in everywhere now that real work is loaded.
    return process.env.SHOW_SAMPLE_CONTENT === "true";
  },
};

export const features = {
  get supabase() {
    return Boolean(env.supabaseUrl && env.supabasePublishableKey);
  },
  get supabaseAdmin() {
    return Boolean(env.supabaseUrl && serverEnv.supabaseSecretKey);
  },
  get stripe() {
    return Boolean(serverEnv.stripeSecretKey);
  },
  /** True when either transport is configured: Resend (preferred) or SMTP. */
  get email() {
    return Boolean(serverEnv.resendApiKey || serverEnv.smtp);
  },
};
