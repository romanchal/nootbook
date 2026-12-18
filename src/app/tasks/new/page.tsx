import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAppUser } from "@/features/auth/guards";
import { isMarketplaceWalletEnabled } from "@/lib/features";
import { getCollegeSubjectsForTask } from "@/features/tasks/queries";
import { PostTaskForm } from "@/features/tasks/post-task-form";
import { AppNavbar } from "@/components/layout/app-navbar";

export const dynamic = "force-dynamic";

export default async function NewTaskPage() {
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
        <main className="mx-auto max-w-xl px-4 py-12 text-center">
          <p className="text-sm text-[var(--status-danger)]">No college assigned to your account.</p>
        </main>
      </div>
    );
  }

  const subjects = await getCollegeSubjectsForTask(collegeId);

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
          <Link href="/tasks" className="hover:text-[var(--text-primary)]">
            Marketplace
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-semibold text-[var(--text-primary)]">Post a task</span>
        </nav>

        <section className="space-y-1.5 border-b border-[var(--border-hairline)] pb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
            Post an academic assistance task
          </h1>
          <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
            Connect with campus earners for document formatting, seminar slides, and technical figures with held escrow.
          </p>
        </section>

        <section className="atelier-card p-6">
          <PostTaskForm subjects={subjects} />
        </section>
      </main>
    </div>
  );
}
