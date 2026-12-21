"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SemesterStageItem } from "@/features/college/queries";

interface StageStepperClientProps {
  collegeSlug: string;
  deptCode: string;
  yearNumber: number;
  semNumber: number;
  stages: SemesterStageItem[];
  initialSequence?: number;
}

export function StageStepperClient({
  collegeSlug,
  deptCode,
  yearNumber,
  semNumber,
  stages,
  initialSequence = 1,
}: StageStepperClientProps) {
  const defaultStage =
    stages.find((s) => s.sequence === initialSequence) ?? stages[0];
  const [activeStageId, setActiveStageId] = useState<string>(
    defaultStage?.id ?? "",
  );

  const activeStage =
    stages.find((s) => s.id === activeStageId) ?? stages[0];

  if (!activeStage) {
    return (
      <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 space-y-4">
        <p className="text-[14px] text-[#475569]">No stages configured for this semester yet.</p>
        <Link href={`/c/${collegeSlug}/library/upload`}>
          <Button>Upload resource</Button>
        </Link>
      </div>
    );
  }

  const offerings = activeStage.subject_offerings ?? [];
  const totalResources = offerings.reduce(
    (sum, off) => sum + (off.resources?.length ?? 0),
    0,
  );

  const allowedTypes: Array<"PAPER" | "ASSIGNMENT" | "PYQ"> =
    activeStage.type === "SEMESTER_EXAM"
      ? ["PAPER", "ASSIGNMENT", "PYQ"]
      : ["PAPER", "ASSIGNMENT"];

  return (
    <div className="space-y-6">
      {/* Horizontal 3-Stage Stepper (client-side state, no reload) */}
      <div
        role="tablist"
        aria-label="Examination stages"
        className="flex flex-wrap items-center gap-2 border-b border-[#e2e8f0] pb-4"
      >
        {stages.map((stage) => {
          const isActive = stage.id === activeStage.id;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveStageId(stage.id)}
              className={`rounded-lg px-4 py-2 text-[14px] font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#1d4ed8] text-white"
                  : "border border-[#e2e8f0] bg-white text-[#475569] hover:text-[#0f172a]"
              }`}
            >
              {stage.label}
            </button>
          );
        })}
      </div>

      {/* Empty Stage Notice or 6-Subject Grid */}
      {offerings.length === 0 ? (
        <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 space-y-4">
          <p className="text-[14px] text-[#475569]">No papers uploaded yet.</p>
          <Link
            href={`/c/${collegeSlug}/library/upload?dept=${deptCode}&year=${yearNumber}&sem=${semNumber}&stage=${activeStage.sequence}`}
          >
            <Button>Upload paper</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {totalResources === 0 && (
            <div className="flex flex-col gap-4 rounded-[12px] border border-[#e2e8f0] bg-[#f8fafc] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[14px] text-[#475569]">
                No papers uploaded yet for {activeStage.label}.
              </p>
              <Link
                href={`/c/${collegeSlug}/library/upload?dept=${deptCode}&year=${yearNumber}&sem=${semNumber}&stage=${activeStage.sequence}`}
              >
                <Button size="sm">Upload paper</Button>
              </Link>
            </div>
          )}

          {/* Max 3 columns on desktop */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {offerings.slice(0, 6).map((off) => {
              const subject = off.subjects;
              const resources = off.resources ?? [];

              return (
                <div
                  key={off.id}
                  className="flex flex-col justify-between gap-4 rounded-[12px] border border-[#e2e8f0] bg-white p-4 transition-shadow hover:shadow-sm"
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-heading text-[16px] font-semibold leading-snug text-[#0f172a]">
                        {subject?.name ?? "Subject"}
                      </h2>
                      {subject?.code && (
                        <Badge variant="secondary">{subject.code}</Badge>
                      )}
                    </div>
                  </div>

                  {/* Resource chips: Paper, Assignment (+ PYQ only on Semester Exam) */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#e2e8f0]">
                    {allowedTypes.map((resType) => {
                      const matched = resources.find((r) => r.type === resType);
                      const label =
                        resType === "PAPER"
                          ? "Paper"
                          : resType === "ASSIGNMENT"
                            ? "Assignment"
                            : "PYQ";

                      if (matched) {
                        return (
                          <Link
                            key={resType}
                            href={`/c/${collegeSlug}/library/paper/${matched.id}`}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#e2e8f0] bg-white px-2.5 py-1 text-[12px] font-medium text-[#1d4ed8] hover:bg-[#f8fafc] transition-colors"
                          >
                            <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>{label}</span>
                          </Link>
                        );
                      }

                      return (
                        <span
                          key={resType}
                          className="inline-flex items-center rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-1 text-[12px] font-medium text-[#475569]"
                        >
                          {label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
