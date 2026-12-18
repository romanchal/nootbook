import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAppUser } from "@/features/auth/guards";
import { isMarketplaceWalletEnabled } from "@/lib/features";
import { getOpenMarketplaceTasks } from "@/features/tasks/queries";
import { TaskCard } from "@/features/tasks/task-card";
import { TASK_TYPE_META } from "@/features/tasks/format";
import { AppNavbar } from "@/components/layout/app-navbar";
import type { TaskType } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

interface TasksPageProps {
  searchParams: Promise<{
    type?: string;
    q?: string;
  }>;
}

export default async function TasksPage({ searchParams }: TasksPageProps) {
  if (!isMarketplaceWalletEnabled) {
    redirect("/dashboard");
  }

  const user = await requireAppUser();
  const collegeId = user.collegeId;

  if (!collegeId) {
    return (
      <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <AppNavbar
          user={{
            id: user.id,
            name: user.name || "Student",
            email: user.email,
            collegeName: user.college?.name,
            collegeCity: user.college?.city,
            roles: user.roles,
          }}
        />
        <main className="mx-auto max-w-4xl px-4 py-12 text-center">
          <p className="text-sm text-[var(--status-danger)]">No college profile is associated with your account.</p>
        </main>
      </div>
    );
  }

  const resolved = await searchParams;
  const selectedType =
    resolved.type && resolved.type in TASK_TYPE_META ? (resolved.type as TaskType) : undefined;
  const query = resolved.q?.trim() || "";

  const tasks = await getOpenMarketplaceTasks(collegeId, {
    type: selectedType,
    search: query || undefined,
  });

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-20 lg:pb-12">
      <AppNavbar
        user={{
          id: user.id,
          name: user.name || "Student",
          email: user.email,
          collegeName: user.college?.name,
          collegeCity: user.college?.city,
          roles: user.roles,
        }}
      />

      <main className="mx-auto flex w-full max-w-[var(--container-max)] flex-col gap-8 px-4 py-8 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Link href="/dashboard" className="hover:text-[var(--text-primary)] transition-colors">
            Dashboard
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-semibold text-[var(--text-primary)]">Task marketplace</span>
        </nav>

        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-hairline)] pb-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              Peer task marketplace
            </h1>
            <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
              {user.college?.name || "Campus"}: post formatting, seminar slides, diagram drafting, or tutoring requests backed by double-entry escrow.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/tasks/my"
              className="inline-flex items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)]"
            >
              My tasks
            </Link>
            <Link
              href="/tasks/new"
              className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
            >
              Post a task
            </Link>
          </div>
        </section>

        {/* Category Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar text-sm">
          <Link
            href="/tasks"
            className={`inline-flex shrink-0 items-center rounded-[var(--radius-inner)] px-3.5 py-2 font-medium transition-colors ${
              !selectedType
                ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                : "border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            All open tasks ({tasks.length})
          </Link>

          {(Object.keys(TASK_TYPE_META) as TaskType[]).map((type) => {
            const meta = TASK_TYPE_META[type];
            const isActive = selectedType === type;
            return (
              <Link
                key={type}
                href={`/tasks?type=${type}`}
                className={`inline-flex shrink-0 items-center rounded-[var(--radius-inner)] px-3.5 py-2 font-medium transition-colors ${
                  isActive
                    ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                    : "border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {meta.label}
              </Link>
            );
          })}
        </div>

        {/* Task Feed */}
        <section>
          {tasks.length === 0 ? (
            <div className="atelier-card p-12 text-center space-y-3">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                No open tasks in this category
              </h2>
              <p className="mx-auto max-w-md text-sm text-[var(--text-secondary)]">
                Need assistance formatting a project report, drawing schematic diagrams, or preparing seminar slides?
              </p>
              <Link
                href="/tasks/new"
                className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
              >
                Post a task
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {tasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
