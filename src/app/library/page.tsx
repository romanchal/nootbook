import Link from "next/link";
import { requireAppUser } from "@/features/auth/guards";
import { getCollegeDepartments } from "@/features/library/queries";
import { AppNavbar } from "@/components/layout/app-navbar";

export const dynamic = "force-dynamic";

const BRANCH_DESCRIPTIONS: Record<string, string> = {
  AI: "Autonomous curriculum for Machine Learning, Deep Learning, Natural Language Processing, Computer Vision, MLOps, and Semester 3 Term I & II exam papers.",
  CSE: "Core computing, Data Structures & Algorithms, Operating Systems, Database Systems, Computer Networks, and autonomous question papers.",
  CIVIL: "Structural Analysis, Concrete Technology, Geotechnical Engineering, Surveying, Transportation, and autonomous question papers.",
  IT: "Web Technologies, Cloud Architecture, Information Security, Software Engineering, DevOps, and autonomous question papers.",
  EE: "Electrical Machines, Power Systems, Control Systems, Power Electronics, Energy Systems, and autonomous question papers.",
  ECE: "Analog & Digital Electronics, Signals & Systems, Communication Systems, Embedded Systems, and autonomous question papers.",
  ETC: "Telecommunication Systems, Digital Signal Processing, RF & Microwave Engineering, Optical Fiber, and autonomous question papers.",
  MECH: "Thermodynamics, Fluid Mechanics, Strength of Materials, Theory of Machines, CAD/CAM, and autonomous question papers.",
};

export default async function LibraryRootPage() {
  const user = await requireAppUser();

  if (!user.collegeId) {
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
        <main className="mx-auto max-w-4xl px-4 py-16 text-center">
          <h1 className="text-2xl font-semibold">No college assigned</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Your account is not linked to a college campus. Please contact your college administrator.
          </p>
          <Link href="/dashboard" className="mt-4 inline-block text-sm font-medium text-[var(--accent-primary)] hover:underline">
            Back to dashboard
          </Link>
        </main>
      </div>
    );
  }

  const departments = await getCollegeDepartments(user.collegeId, { includeAll: true });
  const collegeName =
    user.college?.name ?? "Priyadarshini Bhagwati College of Engineering, Nagpur";
  const collegeCity = user.college?.city ?? "Nagpur";

  const liveDepartments = departments.filter((d) => d.active);
  const comingSoonDepartments = departments.filter((d) => !d.active);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-20 lg:pb-12">
      <AppNavbar
        user={{
          id: user.id,
          name: user.name || "Student",
          email: user.email,
          collegeName,
          collegeCity,
          roles: user.roles,
        }}
      />

      <main className="mx-auto flex w-full max-w-[var(--container-max)] flex-col gap-8 px-4 py-8 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Link href="/dashboard" className="hover:text-[var(--text-primary)] transition-colors">
            Dashboard
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-semibold text-[var(--text-primary)]">Academic library</span>
        </nav>

        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-hairline)] pb-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              {collegeName}
            </h1>
            <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
              {collegeCity} campus library: browse active departments, semester syllabi, unit notes, and verified term question papers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/library/search"
              className="inline-flex items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)]"
            >
              Search
            </Link>
            <Link
              href="/library/bookmarks"
              className="inline-flex items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)]"
            >
              Bookmarks
            </Link>
            <Link
              href="/library/upload"
              className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold hover:bg-[var(--accent-hover)]"
            >
              Upload resource
            </Link>
          </div>
        </section>

        {/* Active Departments */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Active departments
            </h2>
            <span className="text-sm text-[var(--text-secondary)] tabular-nums">
              {liveDepartments.length} live
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {liveDepartments.map((dept) => {
              const description =
                BRANCH_DESCRIPTIONS[dept.code] ||
                "Autonomous curriculum, verified lecture notes, and examination papers.";
              return (
                <Link
                  key={dept.id}
                  href={`/library/${dept.code.toLowerCase()}`}
                  className="atelier-card group flex flex-col gap-4 p-6 transition-colors hover:bg-[var(--bg-surface-active)] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
                        {dept.code}
                      </span>
                      <span className="text-xs font-medium text-[var(--status-success)]">
                        Active
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                      {dept.name}
                    </h3>
                    <p className="max-w-[65ch] text-sm text-[var(--text-secondary)]">
                      {description}
                    </p>
                  </div>

                  <div className="flex sm:flex-col sm:items-end justify-between gap-1 border-t border-[var(--border-hairline)] pt-3 sm:border-t-0 sm:pt-0 shrink-0">
                    <span className="text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                      {dept._count.subjects} subjects
                    </span>
                    <span className="text-sm font-medium text-[var(--accent-primary)]">
                      Explore semesters
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Upcoming Departments */}
        {comingSoonDepartments.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                  Upcoming departments
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Syllabus mapping and question paper verification in preparation
                </p>
              </div>
              <span className="text-sm text-[var(--text-secondary)] tabular-nums">
                {comingSoonDepartments.length} in preparation
              </span>
            </div>

            <div className="atelier-card overflow-hidden">
              <div className="divide-y divide-[var(--border-subtle)]">
                {comingSoonDepartments.map((dept) => {
                  const description =
                    BRANCH_DESCRIPTIONS[dept.code] ||
                    "Syllabus mapping and exam paper verification in progress.";
                  return (
                    <Link
                      key={dept.id}
                      href={`/library/${dept.code.toLowerCase()}`}
                      className="flex flex-col gap-2 px-6 py-4 transition-colors hover:bg-[var(--bg-surface-active)] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
                            {dept.code}
                          </span>
                          <span className="text-base font-semibold text-[var(--text-primary)]">
                            {dept.name}
                          </span>
                        </div>
                        <p className="text-sm text-[var(--text-secondary)] max-w-[65ch]">
                          {description}
                        </p>
                      </div>
                      <span className="text-sm font-medium text-[var(--text-secondary)] shrink-0">
                        In preparation
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
