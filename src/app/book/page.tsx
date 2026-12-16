import { BookingWizard } from "@/components/booking/wizard";
import { getCatalog, getSettings } from "@/lib/data/public";
import { getViewer } from "@/lib/auth/session";
import { allowedPaymentOptions } from "@/lib/booking/quote-server";
import { features } from "@/lib/env";
import { todayYmd } from "@/lib/scheduling/tz";
import { releaseAbandonedBooking } from "@/lib/booking/payments";
import { BookingSoon } from "@/components/booking/booking-soon";
import { BRAND } from "@/lib/brand";
import { FormBackup } from "@/components/agency/form-backup";

export default async function BookPage({ searchParams }: PageProps<"/book">) {
  const params = await searchParams;
  // Until the booking database is connected, don't let visitors fill in eight steps that fail at the end.
  if (!features.supabaseAdmin && process.env.NODE_ENV === "production") {
    const pick = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.slice(0, 60);
    const [settings, catalog] = await Promise.all([getSettings(), getCatalog()]);
    return <BookingSoon email={settings.email || BRAND.email} pkg={pick(params.package)} service={pick(params.service)} sqft={pick(params.sqft)?.replace(/[^\d]/g, "").slice(0, 6) || undefined} catalog={catalog} />;
  }
  const [catalog, settings, viewer] = await Promise.all([getCatalog(), getSettings(), getViewer()]);
  const c = viewer?.customer;
  const prefill = c
    ? {
        first_name: c.first_name,
        last_name: c.last_name,
        email: c.email,
        phone: c.phone ?? "",
        company: c.company ?? "",
        brokerage: c.brokerage ?? "",
        sms_opt_in: c.sms_opt_in,
        marketing_opt_in: c.marketing_opt_in,
      }
    : viewer?.user.email
      ? { email: viewer.user.email }
      : null;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const cancelledId = one(params.cancelled);
  const token = one(params.t);
  if (cancelledId && token && features.supabaseAdmin && /^[0-9a-f-]{36}$/.test(cancelledId) && /^[a-f0-9]{32}$/.test(token)) {
    await releaseAbandonedBooking(cancelledId, token).catch((e) => console.error("[book] release failed", e));
  }

  return (
    <>
    <BookingWizard
      catalog={catalog}
      timezone={settings.timezone}
      today={todayYmd(settings.timezone)}
      payment={settings.payment_options}
      paymentOptions={allowedPaymentOptions(settings, features.stripe)}
      defaultDurationMinutes={settings.scheduling.default_duration_minutes}
      prefill={prefill}
      signedIn={Boolean(viewer)}
      intent={{
        packageSlug: one(params.package),
        serviceSlug: one(params.service),
        resume: one(params.resume) === "1",
        cancelled: Boolean(one(params.cancelled)),
      }}
    />
    {/* Backup contact under the wizard; the bottom padding clears its fixed total bar. */}
    <div className="container-page pb-40">
      <FormBackup />
    </div>
    </>
  );
}
