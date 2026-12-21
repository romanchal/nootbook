"use client";

import { ArrowRight } from "lucide-react";
import { isMarketplaceWalletEnabled } from "@/lib/features";

const ACADEMIC_PILLARS = [
  {
    step: "01",
    title: "Structured academic archive",
    hierarchy: "Branch → Semester → Subject → Term papers",
    summary:
      "Every official question paper is organized by department, semester, and course code so PBCOE Autonomous students can find verified materials in seconds.",
    href: "#branches",
    cta: "Browse engineering branches",
  },
  {
    step: "02",
    title: "Bloom's & CO mapping",
    hierarchy: "Question → BL1–BL5 level → Course outcome",
    summary:
      "Each question is mapped to Bloom's Taxonomy (BL1–BL5) and Course Outcomes (CO1–CO5), showing both what topics are tested and the depth expected in answers.",
    href: "#papers",
    cta: "Inspect exam papers",
  },
  {
    step: "03",
    title: "Split-screen Paper Studio",
    hierarchy: "Switch papers → Quick-Solve → Practice timer",
    summary:
      "Open all 7 papers in a 3-pane studio with Bloom's & CO breakdowns, practice checklists, inline auto-saved scratchpads, and clean PDF downloads.",
    href: "/library/paper/res-pbcoe-ds-term1",
    cta: "Open Paper Studio",
  },
];

const FULL_PILLARS = [
  {
    step: "01",
    title: "Structured academic archive",
    hierarchy: "Branch → Semester → Subject → Term papers",
    summary:
      "Every official question paper is mapped by Bloom's Taxonomy (BL1–BL5) and Course Outcomes (CO1–CO5), showing both what topics are tested and the depth expected in answers.",
    href: "#papers",
    cta: "Inspect exam papers",
  },
  {
    step: "02",
    title: "Peer assistance marketplace",
    hierarchy: "Post request → Compare bids → Verify delivery",
    summary:
      "Students post formatting, seminar slide, diagram, or tutoring tasks with a clear budget and deadline. Verified campus peers submit proposals for review before work begins.",
    href: "#marketplace",
    cta: "See task workflow",
  },
  {
    step: "03",
    title: "Double-entry escrow ledger",
    hierarchy: "Escrow hold → Deliverable check → Release",
    summary:
      "Task funds lock at proposal acceptance, settle down to exact paise (₹0.01), and release to the earner only after requester approval — backed by admin dispute resolution.",
    href: "#wallet",
    cta: "Review ledger model",
  },
];

export function ConceptOverview() {
  const pillars = isMarketplaceWalletEnabled ? FULL_PILLARS : ACADEMIC_PILLARS;

  return (
    <section
      id="how-it-works"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-[var(--section-py-normal)]"
    >
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl space-y-2">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
            How Nootbook works
          </h2>
          <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] leading-relaxed [text-wrap:pretty]">
            {isMarketplaceWalletEnabled
              ? "Three connected systems built for PBCOE Autonomous: verified academic archives, structured peer collaboration, and paise-level escrow accounting."
              : "Built for PBCOE Autonomous: branch-wise academic archives, Bloom's Taxonomy & Course Outcome mapping, and printable examination sheets."}
          </p>
        </div>

        <div className="atelier-card grid grid-cols-1 divide-y divide-[var(--border-hairline)] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {pillars.map((pillar) => (
            <div key={pillar.step} className="flex flex-col justify-between gap-6 p-6 sm:p-8">
              <div className="space-y-3">
                <span className="font-mono text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                  Pillar {pillar.step}
                </span>

                <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                  {pillar.title}
                </h3>

                <p className="border-y border-[var(--border-subtle)] py-2 font-mono text-xs text-[var(--text-primary)]">
                  {pillar.hierarchy}
                </p>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {pillar.summary}
                </p>
              </div>

              <div>
                <a
                  href={pillar.href}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  <span>{pillar.cta}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
