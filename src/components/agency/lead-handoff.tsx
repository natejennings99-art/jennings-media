import { Mail, MessageSquare } from "lucide-react";
import { BRAND } from "@/lib/brand";

const sms = BRAND.phoneHref.replace(/^tel:/, "sms:");

/** Shown after a submit that reached neither the database nor an email (delivered === false): the visitor gets one tap to send it straight to Nate, plus the phone and email in plain sight. */
export function LeadHandoff({ subject, lines }: { subject: string; lines: string[] }) {
  const body = lines.filter(Boolean).join("\n");
  const button = "inline-flex h-12 items-center gap-2 rounded-full border border-white/15 px-5 text-[14px] font-semibold text-bone-50 hover:border-accent-300";
  return (
    <div data-form-backup role="alert" className="mt-8 max-w-md rounded-2xl border border-accent-300/40 bg-white/[0.02] p-6">
      <p className="text-[16px] font-semibold text-bone-50">Please also send this to Nate directly</p>
      <p className="mt-2 text-[15px] leading-relaxed text-mist-300">
        We could not confirm that this form was saved on our side. One tap sends it by text or email, with your details already filled in. Or call{" "}
        <a href={BRAND.phoneHref} className="whitespace-nowrap text-bone-50 underline underline-offset-4">{BRAND.phone}</a>
        {BRAND.email ? <> or write to <span className="inline-block max-w-full break-all text-bone-50">{BRAND.email}</span></> : null}.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <a href={`${sms}?&body=${encodeURIComponent(`${subject}\n${body}`)}`} className={button}>
          <MessageSquare className="size-4" /> Text {BRAND.phone}
        </a>
        <a href={`mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`} className={button}>
          <Mail className="size-4" /> Email instead
        </a>
      </div>
    </div>
  );
}
