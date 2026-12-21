"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Printer, Search } from "lucide-react";
import { ExamPaperModalTrigger } from "@/features/library/exam-paper-modal";

interface PaperMeta {
  id: string;
  courseCode: string;
  courseName: string;
  term: "Term I" | "Term II";
  maxMarks: number;
  duration: string;
  docNumber: string;
  bloomLevels: string[];
  courseOutcomes: string[];
  keyTopics: string;
}

const OFFICIAL_PAPERS: PaperMeta[] = [
  {
    id: "res-pbcoe-ds-term1",
    courseCode: "AI301T",
    courseName: "Data Structure",
    term: "Term I",
    maxMarks: 30,
    duration: "1.30 hr",
    docNumber: "PBCOE/AI/26-27/DS/AI/T-01",
    bloomLevels: ["BL1", "BL2", "BL3"],
    courseOutcomes: ["CO1", "CO2", "CO3"],
    keyTopics: "Heap Sort, Binary Search, Infix to Postfix, Stack & Queue Operations",
  },
  {
    id: "res-pbcoe-eco-term1",
    courseCode: "HUM305T",
    courseName: "Engineering Economics (Theory)",
    term: "Term I",
    maxMarks: 15,
    duration: "1.00 hr",
    docNumber: "PBCOE/ME/EC/ETC/AI/IT/CSE/EE/CE/26-27/EE/T-01",
    bloomLevels: ["BL2"],
    courseOutcomes: ["CO1", "CO2"],
    keyTopics: "Micro vs Macroeconomics, Price Elasticity, Law of Demand, Factors of Production",
  },
  {
    id: "res-pbcoe-java-term1",
    courseCode: "AI302T",
    courseName: "Object Oriented Programming with Java",
    term: "Term I",
    maxMarks: 30,
    duration: "1.30 hr",
    docNumber: "PBCOE/AI/26-27/OOPJ/T-01",
    bloomLevels: ["BL2", "BL3", "BL4"],
    courseOutcomes: ["CO1", "CO2", "CO3"],
    keyTopics: "JVM/JRE/JDK, Garbage Collection, Static Members, Constructor Overloading, Inheritance",
  },
  {
    id: "res-pbcoe-evs-term2",
    courseCode: "HUT306T",
    courseName: "Environmental Science",
    term: "Term II",
    maxMarks: 15,
    duration: "1.00 hr",
    docNumber: "PBCOE/AI/26-27/HSSM/EVS/T-02",
    bloomLevels: ["BL1", "BL2", "BL3"],
    courseOutcomes: ["CO2", "CO3"],
    keyTopics: "Biodiversity Hotspots, In-situ vs Ex-situ Conservation, Air, Noise, Water & Soil Pollution",
  },
  {
    id: "res-pbcoe-eco-term2",
    courseCode: "HUM305T",
    courseName: "Engineering Economics (Theory)",
    term: "Term II",
    maxMarks: 15,
    duration: "1.00 hr",
    docNumber: "PBCOE/ME/EC/ETC/AI/IT/CSE/EE/CE/26-27/T-02",
    bloomLevels: ["BL2"],
    courseOutcomes: ["CO2", "CO3"],
    keyTopics: "Business Cycle, Monopoly & Oligopoly, Cost Analysis, Inflation, Direct & Indirect Taxes",
  },
  {
    id: "res-pbcoe-ds-term2",
    courseCode: "AI301T",
    courseName: "Data Structure",
    term: "Term II",
    maxMarks: 30,
    duration: "1.30 hr",
    docNumber: "PBCOE/AI/26-27/PCC-DS/T-02",
    bloomLevels: ["BL1", "BL2", "BL3"],
    courseOutcomes: ["CO3", "CO4", "CO5"],
    keyTopics: "Linked Lists, Binary Search Trees, AVL Tree Rotations, Kruskal's MST, DFS & BFS",
  },
  {
    id: "res-pbcoe-java-term2",
    courseCode: "AI302T",
    courseName: "Object Oriented Programming with Java",
    term: "Term II",
    maxMarks: 30,
    duration: "1.30 hr",
    docNumber: "PBCOE/AI/26-27/OOPJ/T-02",
    bloomLevels: ["BL2", "BL4", "BL5"],
    courseOutcomes: ["CO3", "CO4", "CO5"],
    keyTopics: "User-defined Packages, Access Protection, Interfaces, Exception Handling, Thread Lifecycle",
  },
];

export function PapersRepository() {
  const [selectedTerm, setSelectedTerm] = useState<"All" | "Term I" | "Term II">("All");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredPapers = OFFICIAL_PAPERS.filter((paper) => {
    const matchesTerm = selectedTerm === "All" || paper.term === selectedTerm;
    const matchesSearch =
      paper.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      paper.courseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      paper.keyTopics.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTerm && matchesSearch;
  });

  return (
    <section
      id="papers"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-[var(--section-py-normal)]"
    >
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              Exam papers repository (Term I &amp; II)
            </h2>
            <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] leading-relaxed [text-wrap:pretty]">
              Official Semester 3 autonomous question papers. Open any sheet to inspect subquestions, filter by cognitive depth, or print a clean copy.
            </p>
          </div>

          <a
            href="/papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-2 rounded-[var(--radius-inner)] px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)] shrink-0"
          >
            <Download className="h-4 w-4" />
            <span>Consolidated PDF (42 KB)</span>
          </a>
        </div>

        {/* Open-Canvas Filter Bar + Bloom's Taxonomy Key */}
        <div className="mb-6 space-y-4 border-y border-[var(--border-hairline)] py-4">
          <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              {(["All", "Term I", "Term II"] as const).map((term) => {
                const count =
                  term === "All"
                    ? OFFICIAL_PAPERS.length
                    : OFFICIAL_PAPERS.filter((p) => p.term === term).length;
                const active = selectedTerm === term;
                return (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setSelectedTerm(term)}
                    className={`rounded-[var(--radius-inner)] px-3.5 py-1.5 text-sm font-medium tabular-nums transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {term} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter by subject, code, or topic..."
                aria-label="Filter exam papers by subject or code"
                className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
              />
            </div>
          </div>

          {/* Bloom's Taxonomy Key */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">Taxonomy key:</span>
            <span>BL1 Remember</span>
            <span>·</span>
            <span>BL2 Understand</span>
            <span>·</span>
            <span>BL3 Apply</span>
            <span>·</span>
            <span>BL4 Analyze</span>
            <span>·</span>
            <span>BL5 Evaluate</span>
            <span>·</span>
            <span>CO Course Outcomes</span>
          </div>
        </div>

        {filteredPapers.length === 0 ? (
          <div className="atelier-card p-10 text-center space-y-3">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              No exam papers match &ldquo;{searchTerm}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTerm("All");
                setSearchTerm("");
              }}
              className="btn-primary rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold cursor-pointer hover:bg-[var(--accent-hover)]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="atelier-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm" aria-label="Official Semester 3 exam papers">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-xs font-semibold text-[var(--text-secondary)]">
                    <th scope="col" className="px-6 py-3.5 whitespace-nowrap">
                      Course &amp; topics
                    </th>
                    <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                      Term
                    </th>
                    <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                      Marks &amp; time
                    </th>
                    <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                      Bloom&apos;s &amp; CO
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-right whitespace-nowrap">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredPapers.map((paper) => (
                    <tr
                      key={paper.id}
                      className="transition-colors hover:bg-[var(--bg-surface-active)]"
                    >
                      <td className="px-6 py-4 max-w-md">
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-mono text-xs font-semibold text-[var(--text-secondary)] shrink-0">
                            {paper.courseCode}
                          </span>
                          <span className="font-semibold text-[var(--text-primary)]">
                            {paper.courseName}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                          {paper.keyTopics}
                        </p>
                      </td>

                      <td className="px-4 py-4 font-medium text-[var(--text-primary)] whitespace-nowrap">
                        {paper.term}
                      </td>

                      <td className="px-4 py-4 tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {paper.maxMarks} marks
                        </span>
                        <span className="block text-xs">{paper.duration}</span>
                      </td>

                      <td className="px-4 py-4 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                        <div>{paper.bloomLevels.join(" · ")}</div>
                        <div className="mt-0.5 text-[var(--text-primary)]">
                          {paper.courseOutcomes.join(", ")}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          <ExamPaperModalTrigger paperId={paper.id} buttonLabel="Open sheet" />

                          <Link
                            href={`/library/paper/${paper.id}`}
                            className="inline-flex items-center gap-1.5 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)]"
                            title="Open in Split-Screen Paper Studio"
                          >
                            <Printer className="h-4 w-4 text-[var(--text-secondary)]" />
                            <span>Studio</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
