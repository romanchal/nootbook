import Link from "next/link";
import { notFound } from "next/navigation";
import { requireClassAdminGuard } from "@/features/auth/guards";
import {
  getClassModerationCounts,
  getPendingUploadsQueue,
} from "@/features/library/admin-queries";
import { getAdminReports } from "@/features/admin/reports";
import { getAuditLogs } from "@/features/admin/audit";
import { ClassAdminTabs } from "@/features/library/class-admin-tabs";
import { AppNavbar } from "@/components/layout/app-navbar";

export const dynamic = "force-dynamic";

export default async function ClassAdminPage() {
  const user = await requireClassAdminGuard();

  if (!user.collegeId) {
    notFound();
  }

  const [counts, queue, reports, logs] = await Promise.all([
    getClassModerationCounts(user.collegeId),
    getPendingUploadsQueue(user.collegeId),
    getAdminReports(user.collegeId),
    getAuditLogs({ collegeId: user.collegeId, actorId: user.id, limit: 30 }),
  ]);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-20 lg:pb-12">
      <AppNavbar
        user={{
          id: user.id,
          name: user.name || "Class Admin",
          email: user.email,
          collegeName: user.college?.name,
          collegeCity: user.college?.city,
          roles: user.roles,
        }}
      />

      <main className="mx-auto flex w-full max-w-[var(--container-max)] flex-col gap-8 px-4 py-8 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Link href="/dashboard" className="hover:text-[var(--text-primary)]">
            Dashboard
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-semibold text-[var(--text-primary)]">Class moderation</span>
        </nav>

        <section className="space-y-1.5 border-b border-[var(--border-hairline)] pb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
            Class moderation and verification
          </h1>
          <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
            {user.college?.name || "Campus"}: inspect student uploads, approve verified notes, resolve content flags, and review audit records.
          </p>
        </section>

        {/* Inline 3-Cell Metric Strip */}
        <section aria-label="Moderation counts" className="inline-metric-strip">
          <div className="metric-cell">
            <span className="text-xs text-[var(--text-secondary)]">Pending approvals</span>
            <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {counts.pending}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">Awaiting verification</span>
          </div>

          <div className="metric-cell">
            <span className="text-xs text-[var(--text-secondary)]">Approved resources</span>
            <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {counts.approved}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">Live in college library</span>
          </div>

          <div className="metric-cell">
            <span className="text-xs text-[var(--text-secondary)]">Rejected submissions</span>
            <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {counts.rejected}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">Returned with feedback</span>
          </div>
        </section>

        <section className="atelier-card p-6">
          <ClassAdminTabs queue={queue} reports={reports} logs={logs} />
        </section>
      </main>
    </div>
  );
}
