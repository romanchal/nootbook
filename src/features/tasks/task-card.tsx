import Link from "next/link";
import { formatPaiseToRupees } from "@/lib/money";
import { TASK_STATUS_META, TASK_TYPE_META, formatDeadline } from "./format";
import type { TaskStatus, TaskType } from "@/generated/prisma/client";

interface TaskCardProps {
  task: {
    id: string;
    title: string;
    description: string;
    type: TaskType;
    status: TaskStatus;
    budgetPaise: number;
    deadline: Date | string;
    createdAt: Date | string;
    subject: { name: string; code: string | null } | null;
    student?: { name: string };
    _count?: { bids: number };
  };
}

export function TaskCard({ task }: TaskCardProps) {
  const typeMeta = TASK_TYPE_META[task.type];
  const statusMeta = TASK_STATUS_META[task.status];
  const deadlineInfo = formatDeadline(task.deadline);

  return (
    <Link
      href={`/tasks/${task.id}`}
      className="atelier-card group block p-6 transition-colors hover:bg-[var(--bg-surface-active)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            {typeMeta?.label ?? task.type}
          </span>
          <span
            className={`rounded-[var(--radius-badge)] border px-2.5 py-0.5 text-xs font-medium ${statusMeta.badgeClass}`}
          >
            {statusMeta.label}
          </span>
        </div>

        <span className="font-display text-lg font-semibold tabular-nums text-[var(--text-primary)]">
          {formatPaiseToRupees(task.budgetPaise)}
        </span>
      </div>

      <div className="mt-3 space-y-1">
        <h3 className="text-lg font-semibold tracking-tight text-[var(--text-primary)] line-clamp-1">
          {task.title}
        </h3>
        <p className="text-sm text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-2">
          {task.subject && (
            <span className="font-medium text-[var(--text-primary)]">
              {task.subject.name}
              {task.subject.code ? ` (${task.subject.code})` : ""}
            </span>
          )}
          {task.student && <span>· {task.student.name}</span>}
        </div>

        <div className="flex items-center gap-3 tabular-nums">
          <span className="font-medium text-[var(--text-primary)]">
            {task._count?.bids ?? 0} {task._count?.bids === 1 ? "bid" : "bids"}
          </span>
          <span
            className={
              deadlineInfo.isPast
                ? "font-semibold text-[var(--status-danger)]"
                : "text-[var(--text-secondary)]"
            }
          >
            {deadlineInfo.text}
          </span>
        </div>
      </div>
    </Link>
  );
}
