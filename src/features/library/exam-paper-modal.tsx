"use client";

import { useEffect, useState } from "react";
import { PBCOEExamPaperSheet } from "./exam-paper-sheet";
import { PBCOE_PAPERS } from "./pbcoe-exam-papers-data";

interface ExamPaperModalTriggerProps {
  paperId: string;
  buttonLabel?: string;
}

export function ExamPaperModalTrigger({
  paperId,
  buttonLabel = "View Official Paper",
}: ExamPaperModalTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const paper = PBCOE_PAPERS[paperId];

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (!paper) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)] cursor-pointer"
      >
        <span>{buttonLabel}</span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/50 backdrop-blur-sm animate-in fade-in overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto max-h-[92dvh] w-full max-w-4xl overflow-y-auto whitespace-normal rounded-[var(--radius-outer)] bg-[var(--bg-elevated)] text-left shadow-[var(--shadow-elevated)]"
          >
            <div className="p-4 sm:p-6">
              <PBCOEExamPaperSheet
                paper={paper}
                onClose={() => setIsOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
