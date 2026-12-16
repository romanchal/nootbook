"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Printer, Download, Search, X } from "lucide-react";
import { type PBCOEExamPaperData } from "./pbcoe-exam-papers-data";

interface ExamPaperSheetProps {
  paper: PBCOEExamPaperData;
  onClose?: () => void;
  showPrintAction?: boolean;
}

function normalizeBlTokens(raw: string): string[] {
  return raw
    .split(/[,/\s]+/)
    .map((part) => part.replace(/^(?:BL|L)/i, "").trim())
    .filter(Boolean)
    .map((n) => `BL${n}`);
}

function normalizeCoToken(raw: string): string {
  const digits = raw.replace(/^CO/i, "").trim().replace(/^0+/, "");
  return digits ? `CO${digits}` : raw.trim().toUpperCase();
}

export function PBCOEExamPaperSheet({
  paper,
  onClose,
  showPrintAction = true,
}: ExamPaperSheetProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBl, setSelectedBl] = useState<string>("ALL");
  const [selectedCo, setSelectedCo] = useState<string>("ALL");
  const [copiedLink, setCopiedLink] = useState(false);

  const blOptions = useMemo(() => {
    const set = new Set<string>();
    paper.questions.forEach((q) => {
      if (!q.isOrDivider && q.bl) {
        normalizeBlTokens(q.bl).forEach((token) => set.add(token));
      }
    });
    return Array.from(set).sort();
  }, [paper.questions]);

  const coOptions = useMemo(() => {
    const set = new Set<string>();
    paper.questions.forEach((q) => {
      if (!q.isOrDivider && q.co) {
        set.add(normalizeCoToken(q.co));
      }
    });
    return Array.from(set).sort();
  }, [paper.questions]);

  const isFiltered =
    searchQuery.trim().length > 0 || selectedBl !== "ALL" || selectedCo !== "ALL";

  const visibleQuestions = useMemo(() => {
    if (!isFiltered) return paper.questions;

    const queryLower = searchQuery.trim().toLowerCase();
    return paper.questions.filter((q) => {
      if (q.isOrDivider) return false;
      const matchesText =
        !queryLower ||
        q.question.toLowerCase().includes(queryLower) ||
        q.qNo.toLowerCase().includes(queryLower);
      const matchesBl =
        selectedBl === "ALL" || normalizeBlTokens(q.bl).includes(selectedBl);
      const matchesCo =
        selectedCo === "ALL" || normalizeCoToken(q.co) === selectedCo;
      return matchesText && matchesBl && matchesCo;
    });
  }, [isFiltered, paper.questions, searchQuery, selectedBl, selectedCo]);

  const matchingCount = useMemo(
    () => visibleQuestions.filter((q) => !q.isOrDivider).length,
    [visibleQuestions],
  );

  function handlePrint() {
    window.print();
  }

  async function handleCopyShareLink() {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/library/paper/${paper.id}`
        : `/library/paper/${paper.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl rounded-[var(--radius-outer)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-10 text-[var(--text-primary)] shadow-[var(--shadow-surface)] print:max-w-none print:border-none print:p-0 print:shadow-none">
      {/* Top Action Bar (hidden in print) */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4 print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs font-medium text-[var(--text-secondary)]">
            {paper.docNumber}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)] cursor-pointer"
          >
            {copiedLink ? (
              <Check className="h-4 w-4 text-[var(--status-success)]" />
            ) : (
              <Copy className="h-4 w-4 text-[var(--text-secondary)]" />
            )}
            <span>{copiedLink ? "Link copied" : "Share link"}</span>
          </button>

          {showPrintAction && (
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)] cursor-pointer"
            >
              <Printer className="h-4 w-4 text-[var(--text-secondary)]" />
              <span>Print sheet</span>
            </button>
          )}

          <a
            href="/papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf"
            download={`${paper.courseCode}-${paper.term.replace(" ", "")}.pdf`}
            className="btn-primary inline-flex items-center gap-1.5 rounded-[var(--radius-inner)] px-3.5 py-1.5 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
          >
            <Download className="h-4 w-4" />
            <span>Original PDF</span>
          </a>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close paper"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-active)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Search & Bloom/CO Filter Toolbar (hidden in print) */}
      <div className="mb-6 flex flex-col gap-3 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] p-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions inside this paper..."
            aria-label="Search questions inside paper"
            className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by Bloom level"
            value={selectedBl}
            onChange={(e) => setSelectedBl(e.target.value)}
            className="rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--border-focus)]"
          >
            <option value="ALL">All Bloom levels</option>
            {blOptions.map((bl) => (
              <option key={bl} value={bl}>
                {bl}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Course Outcome"
            value={selectedCo}
            onChange={(e) => setSelectedCo(e.target.value)}
            className="rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--border-focus)]"
          >
            <option value="ALL">All outcomes</option>
            {coOptions.map((co) => (
              <option key={co} value={co}>
                {co}
              </option>
            ))}
          </select>

          {isFiltered && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedBl("ALL");
                setSelectedCo("ALL");
              }}
              className="rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Reset ({matchingCount})
            </button>
          )}
        </div>
      </div>

      {/* Official PBCOE Institution Header */}
      <header className="mb-5 border-b border-[var(--text-primary)] pb-4 text-center space-y-1">
        <p className="text-right font-mono text-xs font-medium text-[var(--text-secondary)]">
          {paper.docNumber}
        </p>
        <p className="text-sm font-medium text-[var(--text-secondary)]">
          Lokmanya Tilak Jankalyan Shikshan Sanstha&apos;s
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
          Priyadarshini Bhagwati College of Engineering, Nagpur
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          An Autonomous Institution Affiliated to R.T.M. Nagpur University, Nagpur · Accredited Grade &apos;A&apos; by NAAC
        </p>
        <div className="pt-2">
          <p className="text-base font-semibold text-[var(--text-primary)]">
            {paper.department}
          </p>
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            Examination: {paper.term}
          </p>
        </div>
      </header>

      {/* Exam Meta Table */}
      <div className="mb-5 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] text-sm">
        <div className="grid grid-cols-1 border-b border-[var(--border-hairline)] sm:grid-cols-2">
          <div className="border-b border-[var(--border-hairline)] p-3 sm:border-b-0 sm:border-r">
            <span className="text-[var(--text-secondary)]">Semester:</span>{" "}
            <span className="font-semibold">{paper.semester}</span>
          </div>
          <div className="p-3 tabular-nums">
            <span className="text-[var(--text-secondary)]">Session:</span>{" "}
            <span className="font-semibold">{paper.session}</span>
          </div>
        </div>
        <div className="grid grid-cols-1 border-b border-[var(--border-hairline)] sm:grid-cols-2">
          <div className="border-b border-[var(--border-hairline)] p-3 sm:border-b-0 sm:border-r">
            <span className="text-[var(--text-secondary)]">Course code:</span>{" "}
            <span className="font-mono font-medium">{paper.courseCode}</span>
          </div>
          <div className="p-3">
            <span className="text-[var(--text-secondary)]">Course:</span>{" "}
            <span className="font-semibold">{paper.courseName}</span>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2">
          <div className="border-b border-[var(--border-hairline)] p-3 sm:border-b-0 sm:border-r tabular-nums">
            <span className="text-[var(--text-secondary)]">Duration:</span>{" "}
            <span className="font-semibold">{paper.duration}</span>
          </div>
          <div className="p-3 tabular-nums">
            <span className="text-[var(--text-secondary)]">Maximum marks:</span>{" "}
            <span className="font-semibold">{paper.maxMarks}</span>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="mb-5 space-y-1 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] p-4 text-sm text-[var(--text-secondary)]">
        <p className="font-semibold text-[var(--text-primary)]">Instructions</p>
        {paper.instructions.map((inst, idx) => (
          <p key={idx} className="leading-snug">
            {inst}
          </p>
        ))}
      </div>

      {/* Official Questions Table */}
      {visibleQuestions.length === 0 ? (
        <div className="rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-8 text-center text-sm text-[var(--text-secondary)]">
          No questions match the current search or Bloom/CO filter.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[var(--radius-inner)] border border-[var(--border-hairline)]">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-secondary)] font-semibold">
                <th className="w-20 border-r border-[var(--border-hairline)] p-3 text-center">
                  Q. No.
                </th>
                <th className="border-r border-[var(--border-hairline)] p-3 text-left">
                  Questions
                </th>
                <th className="w-16 border-r border-[var(--border-hairline)] p-3 text-center">
                  Marks
                </th>
                <th className="w-16 border-r border-[var(--border-hairline)] p-3 text-center">
                  BL
                </th>
                <th className="w-16 p-3 text-center">CO</th>
              </tr>
            </thead>
            <tbody>
              {visibleQuestions.map((q, idx) => {
                if (q.isOrDivider) {
                  return (
                    <tr
                      key={idx}
                      className="border-y border-[var(--border-hairline)] bg-[var(--bg-sunken)] font-semibold"
                    >
                      <td
                        colSpan={5}
                        className="py-1.5 text-center text-xs tracking-widest text-[var(--text-secondary)]"
                      >
                        OR
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr
                    key={idx}
                    className="border-b border-[var(--border-subtle)] transition-colors hover:bg-[var(--bg-surface-active)] last:border-b-0"
                  >
                    <td className="border-r border-[var(--border-hairline)] p-3 text-center font-semibold text-[var(--text-primary)] align-top tabular-nums">
                      {q.qNo}
                    </td>
                    <td className="border-r border-[var(--border-hairline)] p-3 text-[var(--text-primary)] leading-relaxed whitespace-pre-line align-top">
                      {q.question}
                    </td>
                    <td className="border-r border-[var(--border-hairline)] p-3 text-center font-semibold text-[var(--text-primary)] align-top tabular-nums">
                      {q.marks}
                    </td>
                    <td className="border-r border-[var(--border-hairline)] p-3 text-center font-medium text-[var(--text-secondary)] align-top tabular-nums">
                      {q.bl}
                    </td>
                    <td className="p-3 text-center font-medium text-[var(--text-secondary)] align-top tabular-nums">
                      {q.co}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--text-secondary)]">
        <span>PBCOE Autonomous Consolidated Exam Papers · Semester III</span>
        <span>Grade &apos;A&apos; NAAC Accredited</span>
      </footer>
    </div>
  );
}
