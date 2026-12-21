import Link from "next/link";
import { notFound } from "next/navigation";
import { PBCOE_PAPERS } from "@/features/library/pbcoe-exam-papers-data";
import { SplitPaperStudio } from "@/features/library/split-paper-studio";
import { AppNavbar } from "@/components/layout/app-navbar";
import { requireAppUser } from "@/features/auth/guards";

export const dynamic = "force-dynamic";

interface PaperPageProps {
  params: Promise<{ paperId: string }>;
}

export default async function PaperPage({ params }: PaperPageProps) {
  const user = await requireAppUser();
  const { paperId } = await params;
  const paper = PBCOE_PAPERS[paperId];

  if (!paper) {
    notFound();
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-20 lg:pb-12 print:bg-white print:p-0">
      <div className="print:hidden">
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
      </div>

      <main className="mx-auto flex w-full max-w-[var(--container-max)] flex-col gap-6 px-4 py-8 sm:px-6 print:max-w-none print:p-0">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[var(--text-secondary)] print:hidden">
          <Link href="/dashboard" className="hover:text-[var(--text-primary)]">
            Dashboard
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <Link href="/library" className="hover:text-[var(--text-primary)]">
            Library
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <Link href="/library/ai" className="hover:text-[var(--text-primary)]">
            AI
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <Link href="/library/ai/sem/3" className="hover:text-[var(--text-primary)]">
            Sem 3
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-semibold text-[var(--text-primary)]">
            Paper studio · {paper.courseCode}
          </span>
        </nav>

        <SplitPaperStudio
          initialPaperId={paper.id}
          papers={Object.values(PBCOE_PAPERS)}
        />
      </main>
    </div>
  );
}
