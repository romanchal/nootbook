import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAppUser } from "@/features/auth/guards";
import { db } from "@/lib/db";
import { UploadForm } from "@/features/library/upload-form";
import { AppNavbar } from "@/components/layout/app-navbar";

export const dynamic = "force-dynamic";

interface UploadPageProps {
  searchParams: Promise<{ subjectId?: string; deptCode?: string }>;
}

export default async function UploadPage({ searchParams }: UploadPageProps) {
  const user = await requireAppUser();
  const { subjectId } = await searchParams;

  if (!user.collegeId) {
    notFound();
  }

  const subjects = await db.subject.findMany({
    where: { collegeId: user.collegeId, active: true },
    orderBy: [{ department: { name: "asc" } }, { name: "asc" }],
    include: {
      department: { select: { name: true } },
      class: { select: { semester: true } },
    },
  });

  const formattedSubjects = subjects.map((s) => ({
    id: s.id,
    name: s.name,
    code: s.code,
    departmentName: s.department.name,
    semester: s.class.semester,
  }));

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

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Link href="/dashboard" className="hover:text-[var(--text-primary)]">
            Dashboard
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <Link href="/library" className="hover:text-[var(--text-primary)]">
            Library
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-semibold text-[var(--text-primary)]">Upload resource</span>
        </nav>

        <section className="space-y-1.5 border-b border-[var(--border-hairline)] pb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
            Upload academic resource
          </h1>
          <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
            {user.college?.name || "Campus"}: share question papers, lecture notes, or lab records. Submissions are reviewed by a class moderator before publishing.
          </p>
        </section>

        <section className="atelier-card p-6">
          <UploadForm subjects={formattedSubjects} preselectedSubjectId={subjectId} />
        </section>
      </main>
    </div>
  );
}
