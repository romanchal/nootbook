"use client";

import { ArrowRight } from "lucide-react";

const PILLARS = [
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
            Three connected systems built for PBCOE Autonomous: verified academic archives, structured peer collaboration, and paise-level escrow accounting.
          </p>
        </div>

        <div className="atelier-card grid grid-cols-1 divide-y divide-[var(--border-hairline)] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {PILLARS.map((pillar) => (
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
