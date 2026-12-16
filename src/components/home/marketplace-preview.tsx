"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface MarketplaceTask {
  id: string;
  title: string;
  department: string;
  bounty: string;
  category: string;
  timeRemaining: string;
}

const LIFECYCLE_STEPS = [
  {
    step: "1. Post request",
    detail: "Set category, deadline, and budget",
  },
  {
    step: "2. Compare bids",
    detail: "Review proposals from verified peers",
  },
  {
    step: "3. Lock escrow",
    detail: "Funds hold safely before work starts",
  },
  {
    step: "4. Verify & release",
    detail: "Approve deliverable to settle payout",
  },
];

const SAMPLE_TASKS: MarketplaceTask[] = [
  {
    id: "task-1",
    title: "Data Structures lab record & Heap Sort analysis report",
    department: "Artificial Intelligence (AI)",
    bounty: "₹180",
    category: "Lab record",
    timeRemaining: "1 day left",
  },
  {
    id: "task-2",
    title: "OS process synchronization & Dining Philosophers seminar PPT",
    department: "Computer Science (CSE)",
    bounty: "₹250",
    category: "Seminar PPT",
    timeRemaining: "3 days left",
  },
  {
    id: "task-3",
    title: "Applied Mathematics III differential equations Unit 2 notes",
    department: "AI & Common Core",
    bounty: "₹200",
    category: "Study notes",
    timeRemaining: "Completed",
  },
];

export function MarketplacePreview() {
  return (
    <section
      id="marketplace"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-[var(--section-py-normal)]"
    >
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              Student peer task marketplace
            </h2>
            <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] leading-relaxed [text-wrap:pretty]">
              Collaborate with fellow PBCOE students on lab formatting, seminar presentations, diagram drafting, and study notes — with every bounty protected by escrow.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/tasks/new"
              className="inline-flex items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)]"
            >
              Post a task
            </Link>
            <Link
              href="/tasks"
              className="btn-primary inline-flex items-center gap-2 rounded-[var(--radius-inner)] px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
            >
              <span>Explore campus tasks</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* 4-Step Task Lifecycle Strip */}
        <div className="mb-8 inline-metric-strip md:grid-cols-4">
          {LIFECYCLE_STEPS.map((item) => (
            <div key={item.step} className="metric-cell">
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {item.step}
              </span>
              <span className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {item.detail}
              </span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {SAMPLE_TASKS.map((task) => (
            <article
              key={task.id}
              className="atelier-card flex flex-col justify-between p-6 transition-colors hover:bg-[var(--bg-surface-active)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    {task.category}
                  </span>
                  <span className="text-base font-semibold tabular-nums text-[var(--text-primary)]">
                    {task.bounty}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                  {task.title}
                </h3>

                <p className="text-sm text-[var(--text-secondary)]">{task.department}</p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-sm">
                <span className="text-xs tabular-nums text-[var(--text-secondary)]">
                  {task.timeRemaining}
                </span>

                <Link
                  href="/tasks"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  <span>View details</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
