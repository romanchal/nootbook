import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAppUser } from "@/features/auth/guards";
import { getSemesterSubjects, getSemesterStages } from "@/features/library/queries";
import { getSemesterYearName } from "@/features/library/format";
import { AppNavbar } from "@/components/layout/app-navbar";

export const dynamic = "force-dynamic";

interface SemesterPageProps {
  params: Promise<{ deptCode: string; sem: string }>;
}

export default async function SemesterPage({ params }: SemesterPageProps) {
  const user = await requireAppUser();
  const { deptCode, sem } = await params;
  const semesterNum = parseInt(sem, 10);

  if (!user.collegeId || isNaN(semesterNum) || semesterNum < 1 || semesterNum > 8) {
    notFound();
  }

  const [result, stages] = await Promise.all([
    getSemesterSubjects(user.collegeId, deptCode, semesterNum),
    getSemesterStages(user.collegeId, deptCode, semesterNum),
  ]);

  if (!result) {
    notFound();
  }

  const { department, subjects } = result;
  const yearName = getSemesterYearName(semesterNum);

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
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[var(--text-secondary)] flex-wrap">
          <Link href="/dashboard" className="hover:text-[var(--text-primary)]">
            Dashboard
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <Link href="/library" className="hover:text-[var(--text-primary)]">
            Library
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <Link
            href={`/library/${department.code.toLowerCase()}`}
            className="hover:text-[var(--text-primary)]"
          >
            {department.code}
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-semibold text-[var(--text-primary)] tabular-nums">
            Semester {semesterNum}
          </span>
        </nav>

        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-hairline)] pb-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              {department.name} · Semester {semesterNum}
            </h1>
            <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
              {yearName}. Select a subject to inspect Term I, Term II, and Semester Exam question papers or lecture notes.
            </p>
          </div>

          <Link
            href="/library/upload"
            className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold hover:bg-[var(--accent-hover)] shrink-0"
          >
            Upload resource
          </Link>
        </section>

        {/* Hermes Stage Strip (when stages are provisioned for this semester) */}
        {stages.length > 0 && (
          <section aria-label="Examination stages" className="inline-metric-strip">
            {stages.map((stage) => (
              <div key={stage.id} className="metric-cell">
                <span className="text-xs text-[var(--text-secondary)]">
                  {stage.type === "SEMESTER_EXAM" ? "Semester exam" : "Term stage"}
                </span>
                <span className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {stage.label}
                </span>
                <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                  {stage.subjectOfferings.length} offerings · {stage._count.resources} resources
                </span>
              </div>
            ))}
          </section>
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Curriculum subjects
            </h2>
            <span className="text-sm text-[var(--text-secondary)] tabular-nums">
              {subjects.length} subjects
            </span>
          </div>

          {subjects.length === 0 ? (
            <div className="atelier-card p-12 text-center text-sm text-[var(--text-secondary)]">
              No subjects uploaded yet for Semester {semesterNum}.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {subjects.map((sub) => {
                const resourceCount = sub._count.resources;
                return (
                  <Link
                    key={sub.id}
                    href={`/library/${department.code.toLowerCase()}/subject/${sub.id}`}
                    className="atelier-card flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-[var(--bg-surface-active)]"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
                          {sub.code || "Core"}
                        </span>
                        <span className="text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                          {resourceCount} {resourceCount === 1 ? "resource" : "resources"}
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                        {sub.name}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-sm">
                      <span className="text-[var(--text-secondary)]">Papers and notes</span>
                      <span className="font-medium text-[var(--accent-primary)]">Explore</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
