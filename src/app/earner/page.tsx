import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireEarnerGuard } from "@/features/auth/guards";
import { isMarketplaceWalletEnabled } from "@/lib/features";
import {
  getEarnerActiveTasks,
  getEarnerCompletedTasks,
  getEarnerStats,
  getOpenMarketplaceTasks,
} from "@/features/tasks/queries";
import { TaskCard } from "@/features/tasks/task-card";
import { AppNavbar } from "@/components/layout/app-navbar";

export const dynamic = "force-dynamic";

export default async function EarnerPage() {
  if (!isMarketplaceWalletEnabled) {
    redirect("/dashboard");
  }

  const user = await requireEarnerGuard();
  const collegeId = user.collegeId;

  if (!collegeId) {
    notFound();
  }

  const [stats, activeTasks, openTasks, completedTasks] = await Promise.all([
    getEarnerStats(collegeId, user.id),
    getEarnerActiveTasks(collegeId, user.id),
    getOpenMarketplaceTasks(collegeId, { limit: 20 }),
    getEarnerCompletedTasks(collegeId, user.id),
  ]);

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
          <span className="font-semibold text-[var(--text-primary)]">Earner workspace</span>
        </nav>

        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-hairline)] pb-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              Earner workspace
            </h1>
            <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
              {user.college?.name || "Campus"}: review open academic assistance requests, submit proposals, and track deliverables.
            </p>
          </div>

          <Link
            href="/wallet"
            className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)] shrink-0"
          >
            Open wallet
          </Link>
        </section>

        {/* Inline 3-Cell Metric Strip */}
        <section aria-label="Earner metrics" className="inline-metric-strip">
          <div className="metric-cell">
            <span className="text-xs text-[var(--text-secondary)]">Active assignments</span>
            <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {stats.activeCount}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">Tasks in progress</span>
          </div>

          <div className="metric-cell">
            <span className="text-xs text-[var(--text-secondary)]">Completed deliverables</span>
            <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {stats.completedCount}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">Accepted by posters</span>
          </div>

          <div className="metric-cell">
            <span className="text-xs text-[var(--text-secondary)]">Campus rating</span>
            <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {stats.averageRating ? `${stats.averageRating} / 5` : "No ratings"}
            </span>
            <span className="text-xs text-[var(--text-secondary)] tabular-nums">
              {stats.reviewsCount} verified student reviews
            </span>
          </div>
        </section>

        {activeTasks.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                Active assignments ({activeTasks.length})
              </h2>
              <span className="text-sm text-[var(--text-secondary)]">Deliverables due</span>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {activeTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          </section>
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Open campus tasks
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Review requests from classmates and submit proposals
              </p>
            </div>
            <Link
              href="/tasks"
              className="inline-flex items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)]"
            >
              View all tasks
            </Link>
          </div>

          {openTasks.length === 0 ? (
            <div className="atelier-card p-10 text-center text-sm text-[var(--text-secondary)]">
              No open tasks currently available for bidding.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {openTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          )}
        </section>

        {completedTasks.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Completed deliveries
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {completedTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
