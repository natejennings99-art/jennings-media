import type { ReactNode } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { SectionLabel } from "@/components/agency/section-label";
import { TransitionLink } from "@/components/experience/transition";
import { cn } from "@/lib/utils";

/**
 * Small building blocks shared by the plain landing pages (media buying, short-form video,
 * Instagram audit, referral, bundles, packages). Lists and tables only: no charts.
 */
export const landingH2 = "font-display text-[clamp(2rem,4vw,3.5rem)] text-bone-50";
export const landingCta = "group inline-flex h-15 items-center gap-3 rounded-full bg-accent-300 pr-2 pl-7 text-[14px] font-semibold tracking-[0.04em] text-ink-950 uppercase transition-colors hover:bg-bone-50";
export const textLink = "text-bone-50 underline underline-offset-4 hover:text-accent-300";

/** The round-arrow button used in page headers; `href` is usually "#book" or "#form". */
export function JumpButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className={landingCta}>
      {children}
      <span className="grid size-11 place-items-center rounded-full bg-ink-950 text-bone-50 transition-transform duration-500 group-hover:rotate-45">
        <ArrowUpRight className="size-5" />
      </span>
    </a>
  );
}

export function Section({ index, label, title, id, children, className }: { index?: string; label: string; title?: ReactNode; id: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("gutter pb-24", className)} aria-labelledby={id}>
      <SectionLabel index={index} className="mb-6">
        {label}
      </SectionLabel>
      <h2 id={id} className={title ? landingH2 : "sr-only"}>
        {title ?? label}
      </h2>
      <div className={title ? "mt-10" : undefined}>{children}</div>
    </section>
  );
}

/** A plain table that scrolls sideways on phones instead of squeezing. First column is the row header. */
export function PlainTable({ head, rows, minWidth = 560, caption }: { head: string[]; rows: ReactNode[][]; minWidth?: number; caption?: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left" style={{ minWidth }}>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-white/15">
            {head.map((h, i) => (
              <th key={h} scope="col" className={cn("py-3.5 text-[13px] tracking-wide text-mist-400 uppercase", i === 0 ? "pr-4" : "px-4 last:pr-0")}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, n) => (
            <tr key={n} className="border-b border-white/[0.07] align-top">
              {r.map((c, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="py-4 pr-4 text-[15.5px] font-semibold text-bone-50">
                    {c}
                  </th>
                ) : (
                  <td key={i} className="px-4 py-4 text-[15px] leading-relaxed text-mist-300 last:pr-0">
                    {c}
                  </td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CheckList({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <ul className={cn("space-y-4", className)}>
      {items.map((g) => (
        <li key={g} className="flex gap-3 text-[17px] leading-snug text-mist-200">
          <Check className="mt-1 size-4 shrink-0 text-accent-300" /> {g}
        </li>
      ))}
    </ul>
  );
}

export function Steps({ steps }: { steps: readonly { title: string; body: string }[] }) {
  return (
    <ol className={cn("grid gap-8 border-t border-white/10 pt-10 sm:grid-cols-2", steps.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
      {steps.map((s, i) => (
        <li key={s.title}>
          <p className="font-mono text-sm text-accent-300">0{i + 1}</p>
          <p className="mt-3 text-[18px] font-semibold tracking-tight text-bone-50">{s.title}</p>
          <p className="mt-2 text-[15px] leading-relaxed text-mist-400">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function FaqList({ faqs }: { faqs: readonly { q: string; a: string }[] }) {
  return (
    <div className="max-w-[72ch] space-y-6">
      {faqs.map((f) => (
        <details key={f.q} className="border-b border-white/10 pb-5">
          <summary className="cursor-pointer text-[18px] text-bone-50">{f.q}</summary>
          <p className="mt-3 text-[16px] leading-relaxed text-mist-300">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function LinkPills({ label, links }: { label: string; links: readonly { href: string; label: string }[] }) {
  return (
    <nav className="gutter pb-32" aria-label={label}>
      <div className="mb-6">
        <SectionLabel>{label}</SectionLabel>
      </div>
      <ul className="flex flex-wrap gap-3">
        {links.map((l) => (
          <li key={l.href}>
            <TransitionLink href={l.href} className="inline-flex h-11 items-center rounded-full border border-white/15 px-5 text-[14px] text-mist-300 transition-colors hover:border-accent-300 hover:text-bone-50">
              {l.label}
            </TransitionLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Form on the left, phone number and a short note on the right. `id` is the anchor the header button jumps to. */
export function FormSection({ id = "book", index, label, title, children, asideTitle, asideBody }: { id?: string; index?: string; label: string; title: string; children: ReactNode; asideTitle?: string; asideBody?: ReactNode }) {
  return (
    <section id={id} className="gutter grid scroll-mt-28 gap-14 pb-24 lg:grid-cols-12" aria-labelledby={`${id}-title`}>
      <div className="lg:col-span-7">
        <SectionLabel index={index} className="mb-6">
          {label}
        </SectionLabel>
        <h2 id={`${id}-title`} className={cn("mb-10", landingH2)}>
          {title}
        </h2>
        {children}
      </div>
      <aside className="space-y-10 lg:col-span-4 lg:col-start-9 lg:pt-36">
        <div>
          <SectionLabel className="mb-4">Rather call or text?</SectionLabel>
          <a href={BRAND.phoneHref} className="text-lg text-bone-50 hover:text-accent-300">
            {BRAND.phone}
          </a>
          <p className="mt-1 text-[15px] text-mist-500">{BRAND.hours}</p>
        </div>
        {asideTitle && (
          <div>
            <SectionLabel className="mb-4">{asideTitle}</SectionLabel>
            <div className="text-[15.5px] leading-relaxed text-mist-300">{asideBody}</div>
          </div>
        )}
      </aside>
    </section>
  );
}
