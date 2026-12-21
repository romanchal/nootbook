"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  Pause,
  PencilLine,
  Play,
  Printer,
  RotateCcw,
  Search,
  Timer,
} from "lucide-react";
import type { PBCOEExamPaperData } from "./pbcoe-exam-papers-data";

interface SplitPaperStudioProps {
  initialPaperId: string;
  papers: PBCOEExamPaperData[];
}

interface PaperProgressState {
  solvedKeys: string[];
  notes: Record<string, string>;
}

const BLOOM_NAMES: Record<string, string> = {
  BL1: "Remember",
  BL2: "Understand",
  BL3: "Apply",
  BL4: "Analyze",
  BL5: "Evaluate",
};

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

function parseMarksValue(marks: number | string): number {
  if (typeof marks === "number") return marks;
  const parsed = Number.parseFloat(marks);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

const STUDIO_STORAGE_EVENT = "nootbook-studio-storage";

function subscribeStudioStorage(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(STUDIO_STORAGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(STUDIO_STORAGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getStudioProgressRaw(paperId: string): string {
  if (typeof window === "undefined") return "{}";
  try {
    return window.localStorage.getItem(`nootbook:studio:${paperId}`) ?? "{}";
  } catch {
    return "{}";
  }
}

function parsePaperProgress(raw: string): PaperProgressState {
  try {
    const parsed = JSON.parse(raw) as Partial<PaperProgressState>;
    return {
      solvedKeys: Array.isArray(parsed.solvedKeys) ? parsed.solvedKeys : [],
      notes: parsed.notes && typeof parsed.notes === "object" ? parsed.notes : {},
    };
  } catch {
    return { solvedKeys: [], notes: {} };
  }
}

export function SplitPaperStudio({ initialPaperId, papers }: SplitPaperStudioProps) {
  const [activePaperId, setActivePaperId] = useState(initialPaperId);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBl, setSelectedBl] = useState<string>("ALL");
  const [selectedCo, setSelectedCo] = useState<string>("ALL");
  const [quickSolveMode, setQuickSolveMode] = useState(true);
  const [openNotesKey, setOpenNotesKey] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [timerDurationMins, setTimerDurationMins] = useState<25 | 60 | 90>(60);
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const paper = useMemo(
    () => papers.find((p) => p.id === activePaperId) ?? papers[0],
    [activePaperId, papers],
  );

  const rawProgress = useSyncExternalStore(
    subscribeStudioStorage,
    () => getStudioProgressRaw(paper.id),
    () => "{}",
  );
  const progress = useMemo(() => parsePaperProgress(rawProgress), [rawProgress]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  function persistProgress(next: PaperProgressState) {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(`nootbook:studio:${paper.id}`, JSON.stringify(next));
        window.dispatchEvent(new Event(STUDIO_STORAGE_EVENT));
      } catch {
        // Ignore quota errors in private mode
      }
    }
  }

  function handleSelectPaper(nextId: string) {
    setActivePaperId(nextId);
    setSearchQuery("");
    setSelectedBl("ALL");
    setSelectedCo("ALL");
    setOpenNotesKey(null);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/library/paper/${nextId}`);
    }
  }

  function toggleSolved(key: string) {
    const exists = progress.solvedKeys.includes(key);
    const solvedKeys = exists
      ? progress.solvedKeys.filter((k) => k !== key)
      : [...progress.solvedKeys, key];
    persistProgress({ ...progress, solvedKeys });
  }

  function updateNote(key: string, value: string) {
    persistProgress({
      ...progress,
      notes: {
        ...progress.notes,
        [key]: value,
      },
    });
  }

  function selectTimerPreset(mins: 25 | 60 | 90) {
    setTimerRunning(false);
    setTimerDurationMins(mins);
    setSecondsLeft(mins * 60);
  }

  const questionEntries = useMemo(
    () =>
      paper.questions
        .map((q, index) => ({ q, key: `${q.qNo}-${index}` }))
        .filter(({ q }) => !q.isOrDivider),
    [paper.questions],
  );

  const blBreakdown = useMemo(() => {
    const map = new Map<string, { count: number; marks: number }>();
    questionEntries.forEach(({ q }) => {
      const m = parseMarksValue(q.marks);
      normalizeBlTokens(q.bl).forEach((bl) => {
        const cur = map.get(bl) ?? { count: 0, marks: 0 };
        map.set(bl, { count: cur.count + 1, marks: cur.marks + m });
      });
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [questionEntries]);

  const coBreakdown = useMemo(() => {
    const map = new Map<string, { count: number; marks: number }>();
    questionEntries.forEach(({ q }) => {
      const m = parseMarksValue(q.marks);
      const co = normalizeCoToken(q.co);
      const cur = map.get(co) ?? { count: 0, marks: 0 };
      map.set(co, { count: cur.count + 1, marks: cur.marks + m });
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [questionEntries]);

  const isFiltered =
    searchQuery.trim().length > 0 || selectedBl !== "ALL" || selectedCo !== "ALL";

  const visibleEntries = useMemo(() => {
    const allEntries = paper.questions.map((q, index) => ({ q, key: `${q.qNo}-${index}` }));
    if (!isFiltered) return allEntries;

    const queryLower = searchQuery.trim().toLowerCase();
    return allEntries.filter(({ q }) => {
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

  const solvedCount = questionEntries.filter(({ key }) =>
    progress.solvedKeys.includes(key),
  ).length;
  const practicedMarks = questionEntries.reduce(
    (sum, { q, key }) =>
      progress.solvedKeys.includes(key) ? sum + parseMarksValue(q.marks) : sum,
    0,
  );
  const totalQuestionMarks = questionEntries.reduce(
    (sum, { q }) => sum + parseMarksValue(q.marks),
    0,
  );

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
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)_280px] print:block">
      {/* Left Pane: Paper Switcher & Mode Controls */}
      <aside className="space-y-4 print:hidden">
        <div className="atelier-card p-3 space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5 px-1">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Exam papers
            </h2>
            <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
              {papers.length}
            </span>
          </div>

          <div className="space-y-1">
            {papers.map((item) => {
              const active = item.id === paper.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPaper(item.id)}
                  className={`flex w-full flex-col gap-0.5 rounded-[var(--radius-inner)] px-3 py-2 text-left transition-colors cursor-pointer ${
                    active
                      ? "border border-[var(--border-hairline)] bg-[var(--bg-surface-active)] text-[var(--text-primary)]"
                      : "border border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-active)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className={active ? "text-[var(--accent-primary)] font-semibold" : ""}>
                      {item.courseCode}
                    </span>
                    <span>{item.term}</span>
                  </div>
                  <span className="truncate text-sm font-medium">{item.courseName}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick-Solve & Practice Timer */}
        <div className="atelier-card p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Quick-solve mode
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Checklists &amp; inline notes
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={quickSolveMode}
              onClick={() => setQuickSolveMode((prev) => !prev)}
              className={`rounded-[var(--radius-inner)] px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                quickSolveMode
                  ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                  : "border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
              }`}
            >
              {quickSolveMode ? "On" : "Off"}
            </button>
          </div>

          <div className="border-t border-[var(--border-hairline)] pt-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                <Timer className="h-3.5 w-3.5" />
                <span>Practice timer</span>
              </span>
              <span className="font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                {formatClock(secondsLeft)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {([25, 60, 90] as const).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => selectTimerPreset(mins)}
                  className={`rounded-[var(--radius-inner)] py-1 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                    timerDurationMins === mins
                      ? "border border-[var(--border-hairline)] bg-[var(--bg-surface-active)] text-[var(--text-primary)]"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning((prev) => !prev)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)] cursor-pointer"
              >
                {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{timerRunning ? "Pause" : "Start"}</span>
              </button>
              <button
                type="button"
                onClick={() => selectTimerPreset(timerDurationMins)}
                aria-label="Reset timer"
                className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Center Pane: Filterable & Interactive Exam Sheet */}
      <section className="atelier-card p-6 sm:p-8 print:border-none print:bg-white print:p-0 print:text-black print:shadow-none">
        {/* Search & Filter Toolbar */}
        <div className="mb-6 flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions or topics inside paper..."
              aria-label="Search questions inside paper"
              className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by Bloom level"
              value={selectedBl}
              onChange={(e) => setSelectedBl(e.target.value)}
              className="rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--border-focus)]"
            >
              <option value="ALL">All Bloom levels</option>
              {blBreakdown.map(([bl]) => (
                <option key={bl} value={bl}>
                  {bl}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Course Outcome"
              value={selectedCo}
              onChange={(e) => setSelectedCo(e.target.value)}
              className="rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--border-focus)]"
            >
              <option value="ALL">All outcomes</option>
              {coBreakdown.map(([co]) => (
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
                className="rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Official Exam Sheet Header */}
        <header className="mb-5 border-b border-[var(--border-hairline)] pb-4 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              {paper.docNumber}
            </span>
            <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
              {paper.session} · {paper.term}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            {paper.courseName} ({paper.courseCode})
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {paper.department} · Semester {paper.semester} · {paper.maxMarks} marks · {paper.duration}
          </p>
        </header>

        {/* Instructions */}
        <div className="mb-5 border-b border-[var(--border-subtle)] pb-4 text-sm text-[var(--text-secondary)] space-y-1">
          <p className="font-semibold text-[var(--text-primary)]">Instructions</p>
          <div className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
            {paper.instructions.map((inst, idx) => (
              <p key={idx} className="leading-snug text-xs">
                {inst}
              </p>
            ))}
          </div>
        </div>

        {/* Questions List */}
        {visibleEntries.length === 0 ? (
          <div className="py-10 text-center text-sm text-[var(--text-secondary)]">
            No questions match the current search or filter.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-hairline)]">
            {visibleEntries.map(({ q, key }) => {
              if (q.isOrDivider) {
                return (
                  <div
                    key={key}
                    className="bg-[var(--bg-sunken)] py-1.5 text-center font-mono text-xs tracking-widest text-[var(--text-secondary)]"
                  >
                    OR
                  </div>
                );
              }

              const isSolved = progress.solvedKeys.includes(key);
              const noteText = progress.notes[key] ?? "";
              const isNoteOpen = openNotesKey === key;

              return (
                <div key={key} className="py-4 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      {quickSolveMode && (
                        <button
                          type="button"
                          onClick={() => toggleSolved(key)}
                          aria-label={isSolved ? "Mark unsolved" : "Mark solved"}
                          className="mt-0.5 shrink-0 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer print:hidden"
                        >
                          {isSolved ? (
                            <CheckCircle2 className="h-4 w-4 text-[var(--status-success)]" />
                          ) : (
                            <Circle className="h-4 w-4" />
                          )}
                        </button>
                      )}

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--text-secondary)]">
                          <span className="font-semibold text-[var(--text-primary)]">
                            {q.qNo}
                          </span>
                          <span>·</span>
                          <span>{q.bl}</span>
                          <span>·</span>
                          <span>{normalizeCoToken(q.co)}</span>
                          <span>·</span>
                          <span className="tabular-nums">{q.marks} marks</span>
                        </div>

                        <p
                          className={`text-sm leading-relaxed whitespace-pre-line ${
                            isSolved && quickSolveMode
                              ? "text-[var(--text-secondary)]"
                              : "text-[var(--text-primary)]"
                          }`}
                        >
                          {q.question}
                        </p>
                      </div>
                    </div>

                    {quickSolveMode && (
                      <button
                        type="button"
                        onClick={() => setOpenNotesKey(isNoteOpen ? null : key)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer print:hidden"
                      >
                        <PencilLine className="h-3.5 w-3.5" />
                        <span>{noteText.trim() ? "Notes" : "Solve"}</span>
                      </button>
                    )}
                  </div>

                  {quickSolveMode && isNoteOpen && (
                    <div className="mt-3 pl-7 print:hidden">
                      <textarea
                        rows={3}
                        value={noteText}
                        onChange={(e) => updateNote(key, e.target.value)}
                        placeholder="Write key points, formula, or pseudocode (auto-saved locally)..."
                        className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Right Pane: Quick-Solve Inspector & Topic Breakdown */}
      <aside className="space-y-4 print:hidden">
        <div className="atelier-card p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Studio inspector
            </h2>
            <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
              {solvedCount}/{questionEntries.length} solved
            </span>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] border-b border-[var(--border-hairline)]">
            <div className="property-row">
              <span className="text-[var(--text-secondary)]">Practiced marks</span>
              <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                {practicedMarks} / {totalQuestionMarks}
              </span>
            </div>
            <div className="property-row">
              <span className="text-[var(--text-secondary)]">Exam target</span>
              <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                {paper.maxMarks} marks · {paper.duration}
              </span>
            </div>
          </div>

          {/* Bloom's Breakdown */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Bloom&apos;s taxonomy breakdown
            </p>
            <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-hairline)]">
              {blBreakdown.map(([bl, stats]) => {
                const active = selectedBl === bl;
                return (
                  <button
                    key={bl}
                    type="button"
                    onClick={() => setSelectedBl(active ? "ALL" : bl)}
                    className={`flex w-full items-center justify-between py-2 px-1 text-xs transition-colors cursor-pointer ${
                      active
                        ? "text-[var(--accent-primary)] font-semibold"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span>
                      {bl} · {BLOOM_NAMES[bl] ?? "Level"}
                    </span>
                    <span className="tabular-nums">
                      {stats.count}q · {stats.marks}m
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Course Outcome Breakdown */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Course outcomes
            </p>
            <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-hairline)]">
              {coBreakdown.map(([co, stats]) => {
                const active = selectedCo === co;
                return (
                  <button
                    key={co}
                    type="button"
                    onClick={() => setSelectedCo(active ? "ALL" : co)}
                    className={`flex w-full items-center justify-between py-2 px-1 text-xs transition-colors cursor-pointer ${
                      active
                        ? "text-[var(--accent-primary)] font-semibold"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span>{co}</span>
                    <span className="tabular-nums">
                      {stats.count}q · {stats.marks}m
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Export / Print Actions */}
          <div className="space-y-2 pt-1">
            <a
              href="/papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf"
              download={`${paper.courseCode}-${paper.term.replace(" ", "")}.pdf`}
              className="btn-primary flex w-full items-center justify-center gap-2 rounded-[var(--radius-inner)] py-2 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Download className="h-4 w-4" />
              <span>Download original PDF</span>
            </a>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="flex items-center justify-center gap-1.5 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)] cursor-pointer"
              >
                {copiedLink ? (
                  <Check className="h-3.5 w-3.5 text-[var(--status-success)]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                )}
                <span>{copiedLink ? "Copied" : "Share"}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center justify-center gap-1.5 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                <span>Print</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
