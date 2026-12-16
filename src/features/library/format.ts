import type { ResourceType } from "@/generated/prisma/client";

export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = bytes / Math.pow(1024, i);
  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export const RESOURCE_TYPE_META: Record<
  ResourceType,
  { label: string; description: string; badgeClass: string }
> = {
  PAPER: {
    label: "Term Paper",
    description: "Official term examination question papers",
    badgeClass: "border border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
  },
  PYQ: {
    label: "Semester PYQ",
    description: "End-semester previous year examination papers",
    badgeClass: "border border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
  },
  OLD_PAPER: {
    label: "Previous Year Paper",
    description: "Official end-sem and mid-term exam question papers",
    badgeClass: "border border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
  },
  NOTES: {
    label: "Lecture Notes",
    description: "Unit-wise notes, chapter summaries, and revision guides",
    badgeClass: "border border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
  },
  PRACTICAL_FILE: {
    label: "Practical File",
    description: "Lab records, code writeups, and experiment sheets",
    badgeClass: "border border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
  },
  ASSIGNMENT: {
    label: "Assignment",
    description: "Tutorial sheets and assignment question banks",
    badgeClass: "border border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
  },
  LAB_MANUAL: {
    label: "Lab Manual",
    description: "Official laboratory manuals and practical guidelines",
    badgeClass: "border border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
  },
  SLIDES: {
    label: "Presentation Slides",
    description: "Faculty PowerPoint and PDF slide presentations",
    badgeClass: "border border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
  },
  SYLLABUS: {
    label: "Syllabus Copy",
    description: "Curriculum scheme, subject units, and credit breakdown",
    badgeClass: "border border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
  },
};

export function getSemesterYearName(sem: number): string {
  if (sem <= 2) return "First Year";
  if (sem <= 4) return "Second Year";
  if (sem <= 6) return "Third Year";
  return "Final Year";
}
