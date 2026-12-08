"use client";

import Link from "next/link";
import { useState } from "react";
import type { PortfolioProject } from "@/lib/types";
import { PORTFOLIO_CATEGORIES, PORTFOLIO_CATEGORY_LABELS } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CaseCard } from "./case-card";
import { INDUSTRIES, industryMatches } from "@/lib/content/agency";

/** The industry filter comes from the server (?industry=…), so every card is in the HTML Google first sees. */
export function WorkIndex({ projects, industry = null }: { projects: PortfolioProject[]; industry?: string | null }) {
  const [filter, setFilter] = useState<string>("all");
  const available = PORTFOLIO_CATEGORIES.filter((c) => projects.some((p) => p.categories.includes(c)));
  // Industry filters: only industries that have at least one project. They are plain links (?industry=…)
  // so each filtered view is a real page the server renders, and Google can follow it.
  const industries = INDUSTRIES.map((i) => i.name).filter((name) => projects.some((p) => industryMatches(name, p.industry)));
  const shown = projects.filter((p) => (filter === "all" || (p.categories as string[]).includes(filter)) && (!industry || industryMatches(industry, p.industry)));

  return (
    <div className="gutter">
      {industries.length > 1 && (
        <nav className="mb-4" aria-label="Filter work by industry">
          <p className="label mb-3 text-mist-500">Industry</p>
          <ul className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 sm:flex-wrap">
            {[null, ...industries].map((name) => {
              const active = (industry ?? null) === name;
              return (
                <li key={name ?? "all"} className="shrink-0">
                  <Link
                    href={name ? `/work?industry=${encodeURIComponent(name)}` : "/work"}
                    scroll={false}
                    aria-current={active ? "page" : undefined}
                    className={cn("inline-flex h-10 items-center rounded-full border px-4 text-[13px] font-semibold transition-colors", active ? "border-accent-300 bg-accent-300 text-ink-950" : "border-white/15 text-mist-300 hover:border-accent-300 hover:text-bone-50")}
                  >
                    {name ?? "All industries"}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
      <div className="mb-14 flex flex-wrap items-center justify-between gap-6 border-y border-white/10 py-5">
        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1" role="tablist" aria-label="Filter work by type">
          {(["all", ...available] as string[]).map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={filter === c}
              onClick={() => setFilter(c)}
              className={cn("h-10 shrink-0 rounded-full px-5 text-[13px] font-semibold tracking-[0.06em] uppercase transition-colors", filter === c ? "bg-bone-50 text-ink-950" : "text-mist-400 hover:text-bone-50")}
            >
              {c === "all" ? "All" : PORTFOLIO_CATEGORY_LABELS[c as keyof typeof PORTFOLIO_CATEGORY_LABELS]}
            </button>
          ))}
        </div>
        <p className="label flex items-center gap-3 text-mist-500">
          {industry && (
            <Link href="/work" className="rounded-full border border-white/15 px-3 py-1.5 text-bone-50 hover:border-accent-300 hover:text-accent-300" aria-label={`Clear the ${industry} filter`}>
              {industry} ×
            </Link>
          )}
          {String(shown.length).padStart(2, "0")} projects
        </p>
      </div>
      {shown.length === 0 ? (
        <p className="py-24 text-center text-mist-400">No projects in this category yet.</p>
      ) : (
        <div className="grid gap-x-10 gap-y-24 md:grid-cols-2">
          {shown.map((p, i) => (
            <div key={p.id} className={cn("animate-fade-up", i % 2 === 1 && "md:mt-40")} style={{ animationDelay: `${(i % 4) * 80}ms` }}>
              <CaseCard project={p} layout="grid" priority={i < 2} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
