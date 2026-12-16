"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createTaskAction } from "./actions";
import { TASK_TYPE_META } from "./format";
import type { TaskType } from "@/generated/prisma/client";

interface SubjectOption {
  id: string;
  name: string;
  code: string | null;
  department: { code: string };
  class: { semester: number };
}

export function PostTaskForm({ subjects }: { subjects: SubjectOption[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [selectedType, setSelectedType] = useState<TaskType>("FORMATTING");
  const [budgetRupees, setBudgetRupees] = useState<number>(500);

  const [formattedDefaultDeadline] = useState(() => {
    const defaultDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    return defaultDate.toISOString().slice(0, 16);
  });

  const platformFee = 20;
  const totalAmount = budgetRupees + platformFee;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("type", selectedType);

    startTransition(async () => {
      const res = await createTaskAction(formData);
      if (res.error) {
        setError(res.error);
      } else if (res.taskId) {
        router.push(`/tasks/${res.taskId}`);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] p-4 text-xs text-[var(--text-secondary)] space-y-1">
        <div className="font-semibold text-[var(--text-primary)]">
          Academic integrity policy
        </div>
        <p className="leading-relaxed">
          Tasks must provide legitimate academic assistance (formatting, typing rough notes, slide design, diagrams, proofreading, or tutoring). Exam cheating, proxy submissions, and test impersonation are strictly prohibited.
        </p>
      </div>

      {error && (
        <div className="rounded-[var(--radius-inner)] border border-[var(--status-danger)] bg-[var(--bg-sunken)] p-3 text-xs font-medium text-[var(--status-danger)]">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <label className="block text-sm font-medium text-[var(--text-primary)]">
          Assistance category *
        </label>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {(Object.keys(TASK_TYPE_META) as TaskType[]).map((key) => {
            const meta = TASK_TYPE_META[key];
            const isSelected = selectedType === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedType(key)}
                className={`rounded-[var(--radius-inner)] border p-3.5 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "border-[var(--accent-primary)] bg-[var(--bg-surface-active)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface-active)]"
                }`}
              >
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  {meta.label}
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)] line-clamp-2">
                  {meta.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="task-title" className="block text-sm font-medium text-[var(--text-primary)]">
          Task title *
        </label>
        <input
          id="task-title"
          type="text"
          name="title"
          required
          minLength={5}
          maxLength={100}
          placeholder="e.g. Format Unit 3 DBMS project report according to college guidelines"
          className="h-10 w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
        />
        <span className="text-xs text-[var(--text-secondary)]">
          Specify the deliverable clearly (5–100 characters).
        </span>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="task-desc" className="block text-sm font-medium text-[var(--text-primary)]">
          Detailed instructions and requirements *
        </label>
        <textarea
          id="task-desc"
          name="description"
          required
          rows={4}
          minLength={10}
          maxLength={2000}
          placeholder="Specify formatting style, page count, rough sketches provided, tools, or concepts to explain..."
          className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="task-subject" className="block text-sm font-medium text-[var(--text-primary)]">
            Related subject (optional)
          </label>
          <select
            id="task-subject"
            name="subjectId"
            className="h-10 w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--border-focus)]"
          >
            <option value="">General / None</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                [{s.department.code} S{s.class.semester}] {s.name} {s.code ? `(${s.code})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="task-deadline" className="block text-sm font-medium text-[var(--text-primary)]">
            Submission deadline *
          </label>
          <input
            id="task-deadline"
            type="datetime-local"
            name="deadline"
            required
            defaultValue={formattedDefaultDeadline}
            className="h-10 w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm tabular-nums text-[var(--text-primary)] focus:border-[var(--border-focus)]"
          />
        </div>
      </div>

      <div className="space-y-3 border-t border-[var(--border-hairline)] pt-5">
        <div className="flex items-center justify-between">
          <label htmlFor="task-budget" className="text-sm font-medium text-[var(--text-primary)]">
            Proposed budget:{" "}
            <span className="font-semibold tabular-nums">₹{budgetRupees}</span>
          </label>
          <span className="text-xs tabular-nums text-[var(--text-secondary)]">
            Min ₹50 · Max ₹10,000
          </span>
        </div>

        <input
          id="task-budget"
          type="range"
          name="budgetRupees"
          min="50"
          max="3000"
          step="50"
          value={budgetRupees}
          onChange={(e) => setBudgetRupees(Number(e.target.value))}
          className="w-full accent-[var(--accent-primary)]"
        />

        <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-hairline)] text-sm">
          <div className="flex justify-between py-2.5 text-[var(--text-secondary)]">
            <span>Earner task price</span>
            <span className="tabular-nums text-[var(--text-primary)]">₹{budgetRupees}</span>
          </div>
          <div className="flex justify-between py-2.5 text-[var(--text-secondary)]">
            <span>Platform escrow fee</span>
            <span className="tabular-nums text-[var(--text-primary)]">+₹{platformFee}</span>
          </div>
          <div className="flex justify-between py-2.5 font-semibold text-[var(--text-primary)]">
            <span>Total payable</span>
            <span className="tabular-nums">₹{totalAmount}</span>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="btn-primary h-10 w-full rounded-[var(--radius-inner)] text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
      >
        {isPending ? "Posting task..." : "Post task to campus marketplace"}
      </button>
    </form>
  );
}
