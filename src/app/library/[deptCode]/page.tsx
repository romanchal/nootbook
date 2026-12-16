import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAppUser } from "@/features/auth/guards";
import {
  getDepartmentWithClasses,
  getDepartmentYearsHierarchy,
} from "@/features/library/queries";
import { getSemesterYearName } from "@/features/library/format";
import { AppNavbar } from "@/components/layout/app-navbar";

export const dynamic = "force-dynamic";

interface DepartmentPageProps {
  params: Promise<{ deptCode: string }>;
}

export default async function DepartmentPage({ params }: DepartmentPageProps) {
  const user = await requireAppUser();
  const { deptCode } = await params;

  if (!user.collegeId) {
    notFound();
  }

  const [department, yearsHierarchy] = await Promise.all([
    getDepartmentWithClasses(user.collegeId, deptCode, { allowInactive: true }),
    getDepartmentYearsHierarchy(user.collegeId, deptCode),
  ]);

  if (!department) {
    notFound();
  }

  if (!department.active) {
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
            <Link href="/dashboard" className="hover:text-[var(--text-primary)]">
              Dashboard
            </Link>
            <span className="text-[var(--text-muted)]">/</span>
            <Link href="/library" className="hover:text-[var(--text-primary)]">
              Library
            </Link>
            <span className="text-[var(--text-muted)]">/</span>
            <span className="font-semibold text-[var(--text-primary)]">{department.name}</span>
          </nav>

          <section className="atelier-card p-8 sm:p-12 text-center space-y-4">
            <p className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
              {department.code}
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
              {department.name}
            </h1>
            <p className="mx-auto max-w-lg text-sm text-[var(--text-secondary)] leading-relaxed">
              Curriculum mapping, previous year papers, and practical files for {department.name} ({department.code}) are currently under review by campus coordinators.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/library/ai"
                className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-5 py-2.5 text-sm font-semibold hover:bg-[var(--accent-hover)]"
              >
                Explore active AI branch
              </Link>
              <Link
                href="/library"
                className="inline-flex items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)]"
              >
                Back to all branches
              </Link>
            </div>
          </section>
        </main>
      </div>
    );
  }

  const years =
    yearsHierarchy.length > 0 ? yearsHierarchy.map((y) => y.number) : [1, 2, 3, 4];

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
          <Link href="/dashboard" className="hover:text-[var(--text-primary)]">
            Dashboard
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <Link href="/library" className="hover:text-[var(--text-primary)]">
            Library
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-semibold text-[var(--text-primary)]">{department.name}</span>
        </nav>

        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-hairline)] pb-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              {department.name}
            </h1>
            <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
              {department.code} autonomous curriculum. Select a semester to inspect Term I, Term II, and Semester Exam resources.
            </p>
          </div>

          <Link
            href={`/library/search?dept=${department.code}`}
            className="inline-flex items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)] shrink-0"
          >
            Search {department.code}
          </Link>
        </section>

        <div className="flex flex-col gap-8">
          {years.map((yearNum) => {
            const yearName = getSemesterYearName(yearNum * 2);
            const sem1 = (yearNum - 1) * 2 + 1;
            const sem2 = yearNum * 2;
            const yearModel = yearsHierarchy.find((y) => y.number === yearNum);

            return (
              <section key={yearNum} className="space-y-3">
                <h2 className="text-base font-semibold text-[var(--text-primary)] tabular-nums">
                  {yearName} · Year {yearNum}
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[sem1, sem2].map((sem, idx) => {
                    const classMatch = department.classes.find((c) => c.semester === sem);
                    const semModel = yearModel?.semesters.find((s) => s.number === idx + 1);
                    const stageCount = semModel?.stages.length ?? 0;
                    const subjectCount = classMatch?._count.subjects ?? 0;
                    const paperCount = classMatch?._count.resources ?? 0;

                    return (
                      <Link
                        key={sem}
                        href={`/library/${department.code.toLowerCase()}/sem/${sem}`}
                        className="atelier-card flex items-center justify-between p-5 transition-colors hover:bg-[var(--bg-surface-active)]"
                      >
                        <div className="space-y-1">
                          <p className="text-lg font-semibold text-[var(--text-primary)] tabular-nums">
                            Semester {sem}
                          </p>
                          <p className="text-sm text-[var(--text-secondary)] tabular-nums">
                            {subjectCount > 0 ? `${subjectCount} subjects` : "Curriculum available"}
                            {" · "}
                            {paperCount} {paperCount === 1 ? "resource" : "resources"}
                            {stageCount > 0 ? ` · ${stageCount} stages` : ""}
                          </p>
                        </div>

                        <span className="text-sm font-medium text-[var(--accent-primary)] shrink-0">
                          Explore
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
