"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { TASK_STATUS_META, TASK_TYPE_META, formatDeadline } from "./format";
import { formatPaiseToRupees } from "@/lib/money";
import type { TaskStatus, TaskType } from "@/generated/prisma/client";

export interface MyTaskItem {
  id: string;
  title: string;
  description: string;
  type: TaskType;
  status: TaskStatus;
  budgetPaise: number;
  deadline: Date | string;
  createdAt: Date | string;
  subject: { name: string; code: string | null } | null;
  earner: { id: string; name: string } | null;
  _count: { bids: number };
}

interface MyTasksClientProps {
  tasks: MyTaskItem[];
  collegeName?: string;
}

type FilterTab = "ALL" | "OPEN" | "IN_PROGRESS" | "DELIVERED" | "COMPLETED";

export function MyTasksClient({ tasks }: MyTasksClientProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const metrics = useMemo(() => {
    const total = tasks.length;
    const inProgress = tasks.filter((t) => t.status === "ASSIGNED").length;
    const delivered = tasks.filter((t) => t.status === "DELIVERED").length;
    const completed = tasks.filter((t) => t.status === "ACCEPTED").length;
    const totalBudgetPaise = tasks.reduce((sum, t) => sum + t.budgetPaise, 0);

    return {
      total,
      inProgress,
      delivered,
      completed,
      totalBudgetPaise,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (activeTab === "OPEN" && t.status !== "OPEN") return false;
      if (activeTab === "IN_PROGRESS" && t.status !== "ASSIGNED") return false;
      if (activeTab === "DELIVERED" && t.status !== "DELIVERED") return false;
      if (activeTab === "COMPLETED" && t.status !== "ACCEPTED") return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = t.title.toLowerCase().includes(q);
        const matchDesc = t.description.toLowerCase().includes(q);
        const matchSubject = t.subject?.name.toLowerCase().includes(q);
        const matchEarner = t.earner?.name.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchSubject && !matchEarner) {
          return false;
        }
      }

      return true;
    });
  }, [tasks, activeTab, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Unboxed Page Header */}
      <section className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
            My posted tasks
          </h1>
          <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
            Manage requests, inspect submitted bids, review delivered work, and release escrow upon completion.
          </p>
        </div>

        <Link
          href="/tasks/new"
          className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)] shrink-0"
        >
          Post new task
        </Link>
      </section>

      {/* Inline 4-Cell Metric Strip */}
      <section aria-label="Task metrics" className="inline-metric-strip md:grid-cols-4">
        <div className="metric-cell">
          <span className="text-xs text-[var(--text-secondary)]">Total tasks</span>
          <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {metrics.total}
          </span>
          <span className="text-xs text-[var(--text-secondary)]">Lifetime posted</span>
        </div>

        <div className="metric-cell">
          <span className="text-xs text-[var(--text-secondary)]">In progress</span>
          <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {metrics.inProgress}
          </span>
          <span className="text-xs text-[var(--text-secondary)]">Earner assigned</span>
        </div>

        <div className="metric-cell">
          <span className="text-xs text-[var(--text-secondary)]">Deliverables ready</span>
          <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {metrics.delivered}
          </span>
          <span className="text-xs text-[var(--text-secondary)]">Pending review</span>
        </div>

        <div className="metric-cell">
          <span className="text-xs text-[var(--text-secondary)]">Escrow invested</span>
          <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
            {formatPaiseToRupees(metrics.totalBudgetPaise)}
          </span>
          <span className="text-xs text-[var(--text-secondary)]">Double-entry backed</span>
        </div>
      </section>

      {/* Open-Canvas Filter Tabs & Search */}
      <div className="flex flex-col gap-3 border-y border-[var(--border-hairline)] py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-sm">
          {(
            [
              { id: "ALL", label: "All", count: metrics.total },
              {
                id: "OPEN",
                label: "Open bids",
                count: tasks.filter((t) => t.status === "OPEN").length,
              },
              { id: "IN_PROGRESS", label: "In progress", count: metrics.inProgress },
              { id: "DELIVERED", label: "Review needed", count: metrics.delivered },
              { id: "COMPLETED", label: "Completed", count: metrics.completed },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-[var(--radius-inner)] px-3 py-1.5 font-medium tabular-nums transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                    : "border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span>{tab.label}</span>
                <span>({tab.count})</span>
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-64">
          <input
            type="text"
            placeholder="Search tasks..."
            aria-label="Search posted tasks"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <div className="atelier-card p-12 text-center space-y-3">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            {tasks.length === 0 ? "No tasks posted yet" : "No tasks match your filter"}
          </h3>
          <p className="mx-auto max-w-md text-sm text-[var(--text-secondary)]">
            {tasks.length === 0
              ? "Need formatting for a practical record, slide deck design for a seminar, or LaTeX typing? Post a task request."
              : "Try switching tabs or clearing your search query."}
          </p>
          <div className="pt-2">
            <Link
              href="/tasks/new"
              className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
            >
              Post a task
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredTasks.map((task) => {
            const typeMeta = TASK_TYPE_META[task.type];
            const statusMeta = TASK_STATUS_META[task.status];
            const deadlineInfo = formatDeadline(task.deadline);

            const isDelivered = task.status === "DELIVERED";
            const isOpen = task.status === "OPEN";
            const isAssigned = task.status === "ASSIGNED";

            return (
              <Link
                key={task.id}
                href={`/tasks/${task.id}`}
                className="atelier-card block p-6 transition-colors hover:bg-[var(--bg-surface-active)]"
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
                  <h3 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                    {task.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                    {task.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
                  <div className="flex flex-wrap items-center gap-3">
                    {task.subject && (
                      <span className="font-medium text-[var(--text-primary)]">
                        {task.subject.name}
                      </span>
                    )}

                    {task.earner ? (
                      <span>
                        Earner:{" "}
                        <strong className="font-medium text-[var(--text-primary)]">
                          {task.earner.name}
                        </strong>
                      </span>
                    ) : (
                      <span className="tabular-nums">
                        {task._count.bids}{" "}
                        {task._count.bids === 1 ? "submitted bid" : "submitted bids"}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 tabular-nums">
                    <span>{deadlineInfo.text}</span>
                    <span className="font-semibold text-[var(--accent-primary)]">
                      {isDelivered
                        ? "Inspect deliverables"
                        : isOpen
                          ? "Review bids"
                          : isAssigned
                            ? "Track progress"
                            : "View details"}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
