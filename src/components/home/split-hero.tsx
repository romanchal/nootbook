"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ArrowRight, Download, FileText } from "lucide-react";
import { ExamPaperModalTrigger } from "@/features/library/exam-paper-modal";
import { isMarketplaceWalletEnabled } from "@/lib/features";

/**
 * Split Hero Section
 * Open canvas editorial hierarchy paired with an interactive Data Structure (AI301T) preview.
 */
export function SplitHero() {
  const [searchQuery, setSearchQuery] = useState("");

  const sampleSearchSuggestions = [
    { label: "Data Structure (AI301T)", anchor: "#papers" },
    { label: "Java OOP (AI302T)", anchor: "#papers" },
    { label: "Engineering Economics (HUM305T)", anchor: "#papers" },
    { label: "Environmental Science (HUT306T)", anchor: "#papers" },
    { label: "AI Department (Sem 3)", anchor: "#branches" },
  ];

  const filteredSuggestions = searchQuery.trim()
    ? sampleSearchSuggestions.filter((s) =>
        s.label.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : [];

  return (
    <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-[var(--section-py-normal)]">
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Focused Editorial Hero */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <p className="font-mono text-xs font-medium tracking-wide text-[var(--text-secondary)]">
              Priyadarshini Bhagwati College of Engineering, Nagpur · Autonomous
            </p>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--text-primary)] leading-[1.08] [text-wrap:balance]">
              Academic library and examination archive for PBCOE Autonomous
            </h1>

            <p className="max-w-[58ch] text-base text-[var(--text-secondary)] leading-relaxed [text-wrap:pretty]">
              {isMarketplaceWalletEnabled
                ? "Branch-wise curricula, verified Term I & II question papers mapped to Bloom's Taxonomy, and an escrow-backed student task marketplace."
                : "Branch-wise curricula, verified Term I & II question papers mapped to Bloom's Taxonomy, and printable academic sheets."}
            </p>

            {/* Instant Paper Search */}
            <div id="hero-search" className="relative max-w-xl">
              <div className="flex items-center gap-2 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1.5 shadow-[var(--shadow-surface)] focus-within:border-[var(--border-focus)]">
                <Search className="ml-2.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search exam papers (e.g. Data Structure, AI301T, Java)..."
                  aria-label="Search exam papers"
                  className="w-full bg-transparent px-2 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
                <a
                  href="#papers"
                  className="shrink-0 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)]"
                >
                  Find paper
                </a>
              </div>

              {filteredSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-20 mt-2 rounded-[var(--radius-outer)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1.5 shadow-[var(--shadow-elevated)]">
                  {filteredSuggestions.map((item, idx) => (
                    <a
                      key={idx}
                      href={item.anchor}
                      onClick={() => setSearchQuery("")}
                      className="flex items-center justify-between rounded-[var(--radius-inner)] px-3 py-2 text-sm text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)]"
                    >
                      <span className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-[var(--text-secondary)]" />
                        <span>{item.label}</span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Single Primary CTA + Calm Secondary Link */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#papers"
                className="btn-primary inline-flex items-center gap-2 rounded-[var(--radius-inner)] px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
              >
                <span>Explore 7 official papers</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <Link
                href="/library/ai"
                className="inline-flex items-center gap-2 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)]"
              >
                <span>Browse AI branch</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Interactive Paper Specimen Card */}
          <div className="lg:col-span-5">
            <article className="atelier-card mx-auto max-w-md p-6">
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
                <div className="space-y-1">
                  <p className="font-mono text-xs text-[var(--text-secondary)]">
                    Term I · PBCOE/AI/26-27/DS/T-01
                  </p>
                  <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                    Data Structure (AI301T)
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Dept. of Artificial Intelligence · Semester 3
                  </p>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    30 marks
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    1.30 hr
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-[var(--border-subtle)] py-3 text-xs text-[var(--text-secondary)]">
                <span>BL1 Remember</span>
                <span>·</span>
                <span>BL2 Understand</span>
                <span>·</span>
                <span>BL3 Apply</span>
                <span>·</span>
                <span>CO1–CO3</span>
              </div>

              <div className="border-b border-[var(--border-subtle)] py-4 space-y-2">
                <div className="flex items-center justify-between text-sm font-medium text-[var(--text-primary)] tabular-nums">
                  <span>Q.1 a) Data structure definition</span>
                  <span className="text-[var(--text-secondary)]">6 marks · BL1</span>
                </div>
                <p className="text-sm italic text-[var(--text-secondary)] leading-relaxed">
                  &ldquo;Define Data Structure. Explain different types of Data Structure with memory representation.&rdquo;
                </p>
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span>Choice: Solve Q1 or Q2</span>
                  <span>Outcome: CO-01</span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <ExamPaperModalTrigger
                  paperId="res-pbcoe-ds-term1"
                  buttonLabel="View interactive paper"
                />

                <a
                  href="/papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)]"
                >
                  <Download className="h-4 w-4 text-[var(--text-secondary)]" />
                  <span>PDF</span>
                </a>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
