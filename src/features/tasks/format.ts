import type { TaskType, TaskStatus, BidStatus } from "@/generated/prisma/client";

export const TASK_TYPE_META: Record<
  TaskType,
  { label: string; description: string; badgeClass: string; icon: string }
> = {
  FORMATTING: {
    label: "Report / Doc formatting",
    description: "Font styling, table of contents, IEEE/college guideline margins, page numbering",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
    icon: "",
  },
  TYPING: {
    label: "Typing & transcription",
    description: "Transcribing handwritten rough notes into clean typed Word/LaTeX documents",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
    icon: "",
  },
  SLIDE_DESIGN: {
    label: "Presentation / PPT design",
    description: "Designing clean PowerPoint/Canva slide decks for seminars and project reviews",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
    icon: "",
  },
  DIAGRAM: {
    label: "Diagram & schematic drawing",
    description: "Creating digital block diagrams, circuit schematics, UML, and flowcharts",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
    icon: "",
  },
  PROOFREADING: {
    label: "Proofreading & editing",
    description: "Grammar correction, language polish, reference citation formatting",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
    icon: "",
  },
  TUTORING: {
    label: "1-on-1 tutoring",
    description: "Personal senior student tutoring on syllabus concepts and code walkthroughs",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
    icon: "",
  },
  DOUBT_SOLVING: {
    label: "Problem & doubt solving",
    description: "Step-by-step mathematical derivation guidance and algorithm explanation",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
    icon: "",
  },
  PROJECT_GUIDANCE: {
    label: "Project guidance & setup",
    description: "Architecture advice, local environment setup, dependency troubleshooting",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
    icon: "",
  },
};

export const TASK_STATUS_META: Record<
  TaskStatus,
  { label: string; badgeClass: string }
> = {
  OPEN: {
    label: "Open for bids",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--status-success)]",
  },
  ASSIGNED: {
    label: "In progress",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-primary)]",
  },
  DELIVERED: {
    label: "Delivered",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--status-info)]",
  },
  ACCEPTED: {
    label: "Completed",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--status-success)]",
  },
  DISPUTED: {
    label: "Disputed",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--status-danger)]",
  },
  REFUNDED: {
    label: "Refunded",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-secondary)]",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-secondary)]",
  },
};

export const BID_STATUS_META: Record<
  BidStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: "Pending review",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--status-warning)]",
  },
  ACCEPTED: {
    label: "Accepted",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--status-success)]",
  },
  REJECTED: {
    label: "Declined",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-secondary)]",
  },
  WITHDRAWN: {
    label: "Withdrawn",
    badgeClass: "border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-secondary)]",
  },
};

export function formatDeadline(date: Date | string): { text: string; isPast: boolean } {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();

  if (diffMs <= 0) {
    return { text: "Expired", isPast: true };
  }

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 24) {
    return { text: `${hours}h left`, isPast: false };
  }

  const days = Math.floor(hours / 24);
  return { text: `${days}d left`, isPast: false };
}
