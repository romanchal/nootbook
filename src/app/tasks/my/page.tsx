import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAppUser } from "@/features/auth/guards";
import { isMarketplaceWalletEnabled } from "@/lib/features";
import { getStudentPostedTasks } from "@/features/tasks/queries";
import { AppNavbar } from "@/components/layout/app-navbar";
import { MyTasksClient } from "@/features/tasks/my-tasks-client";

export const dynamic = "force-dynamic";

export default async function MyTasksPage() {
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
          <p className="text-sm text-[var(--status-danger)]">
            No college profile associated with your account.
          </p>
        </main>
      </div>
    );
  }

  const tasks = await getStudentPostedTasks(collegeId, user.id);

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
          <Link href="/tasks" className="hover:text-[var(--text-primary)]">
            Marketplace
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-semibold text-[var(--text-primary)]">My tasks</span>
        </nav>

        <MyTasksClient tasks={tasks} collegeName={user.college?.name} />
      </main>
    </div>
  );
}
