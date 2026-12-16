import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

const sms = BRAND.phoneHref.replace(/^tel:/, "sms:");
const link = "whitespace-nowrap text-bone-50 underline underline-offset-4 hover:text-accent-300";

/**
 * The backup way to reach Nate, shown on every form on the site: the public business
 * phone and email from brand.ts. Quiet under the submit button; loud (`failed`) when a
 * submit did not go through or could not be saved, so no lead depends on the form alone.
 */
export function FormBackup({ failed = false, className }: { failed?: boolean; className?: string }) {
  return (
    <div
      data-form-backup
      role={failed ? "alert" : undefined}
      className={cn(failed ? "rounded-2xl border border-accent-300/50 bg-white/[0.03] p-5 text-[15px] leading-relaxed text-mist-200" : "text-[13px] leading-relaxed text-mist-400", className)}
    >
      {failed && <p className="mb-1 text-[16px] font-semibold text-bone-50">This form may not have reached us.</p>}
      <p>
        {failed ? "Please reach Nate directly so your request is not lost: call " : "Form not working, or in a hurry? Call "}
        <a href={BRAND.phoneHref} className={link}>
          {BRAND.phone}
        </a>
        , <a href={sms} className={link}>text the same number</a>
        {BRAND.email && (
          <>
            {" "}
            or email{" "}
            <a href={`mailto:${BRAND.email}`} className={cn(link, "break-all whitespace-normal")}>
              {BRAND.email}
            </a>
          </>
        )}
        . {BRAND.hours}.
      </p>
    </div>
  );
}
