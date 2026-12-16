"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Department {
  code: string;
  name: string;
  focus: string;
  semesters: number;
}

const UPCOMING_DEPARTMENTS: Department[] = [
  {
    code: "CSE",
    name: "Computer Science and Engineering",
    focus: "Algorithms, Operating Systems, DBMS, Networks",
    semesters: 8,
  },
  {
    code: "IT",
    name: "Information Technology",
    focus: "Web Systems, Cloud Architecture, Security, DevOps",
    semesters: 8,
  },
  {
    code: "EE",
    name: "Electrical Engineering",
    focus: "Electrical Machines, Power Systems, Control Systems",
    semesters: 8,
  },
  {
    code: "ECE",
    name: "Electronics & Communication",
    focus: "Analog & Digital Electronics, Signals, Embedded Systems",
    semesters: 8,
  },
  {
    code: "ETC",
    name: "Electronics & Telecommunication",
    focus: "Telecom Systems, DSP, RF & Optical Engineering",
    semesters: 8,
  },
  {
    code: "CIVIL",
    name: "Civil Engineering",
    focus: "Structural Analysis, Concrete Tech, Geotech, Surveying",
    semesters: 8,
  },
  {
    code: "MECH",
    name: "Mechanical Engineering",
    focus: "Thermodynamics, Fluid Mechanics, SOM, CAD/CAM",
    semesters: 8,
  },
];

export function DepartmentsGrid() {
  return (
    <section
      id="branches"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-[var(--section-py-normal)]"
    >
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              8 engineering branches
            </h2>
            <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] leading-relaxed [text-wrap:pretty]">
              Each branch organizes its autonomous curriculum into years, semesters, subjects, and verified examination archives. Artificial Intelligence is live now; seven additional branches are in academic review.
            </p>
          </div>

          <Link
            href="/library/ai"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline shrink-0"
          >
            <span>Explore live AI branch</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Asymmetric 2-Pane Split: Live Branch Card + Hairline Directory */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.45fr]">
          {/* Active Branch */}
          <article className="atelier-card flex flex-col justify-between p-6 sm:p-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4 text-xs">
                <span className="font-mono font-medium text-[var(--text-secondary)] tabular-nums">
                  AI · 8 semesters
                </span>
                <span className="font-semibold text-[var(--status-success)]">
                  Active
                </span>
              </div>

              <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                Artificial Intelligence
              </h3>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Complete autonomous curriculum tree with Semester 3 Term I &amp; II official question papers, Bloom&apos;s Taxonomy mappings (BL1–BL5), and Course Outcomes.
              </p>

              <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-hairline)] text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[var(--text-secondary)]">Official Sem 3 papers</span>
                  <span className="font-semibold tabular-nums text-[var(--text-primary)]">7</span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[var(--text-secondary)]">Featured subjects</span>
                  <span className="font-mono text-xs text-[var(--text-primary)]">
                    AI301T · AI302T · HUM305T · HUT306T
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[var(--text-secondary)]">Assessment stages</span>
                  <span className="text-[var(--text-primary)]">Term I, Term II &amp; End-Sem</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/library/ai"
                className="btn-primary inline-flex items-center gap-2 rounded-[var(--radius-inner)] px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
              >
                <span>Open AI library</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/library/ai/sem/3"
                className="inline-flex items-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)]"
              >
                Semester 3 papers
              </Link>
            </div>
          </article>

          {/* Upcoming 7 Branches Directory (Single Grouped Panel) */}
          <div className="atelier-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-6 py-4">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Branches in curriculum review
              </h3>
              <span className="text-xs tabular-nums text-[var(--text-secondary)]">
                7 departments
              </span>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {UPCOMING_DEPARTMENTS.map((dept) => (
                <div
                  key={dept.code}
                  className="flex flex-col justify-between gap-2 px-6 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-[var(--text-secondary)] w-12 shrink-0">
                        {dept.code}
                      </span>
                      <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {dept.name}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] sm:pl-[58px]">
                      {dept.focus}
                    </p>
                  </div>

                  <span className="text-xs font-medium text-[var(--text-secondary)] shrink-0 sm:pl-4">
                    In review
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
