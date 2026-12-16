import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export const dynamic = "force-dynamic";

interface UnauthorizedPageProps {
  searchParams: Promise<{ required?: string }>;
}

export default async function UnauthorizedPage({ searchParams }: UnauthorizedPageProps) {
  const { required } = await searchParams;

  const roleLabels: Record<string, string> = {
    EARNER: "Earner",
    CLASS_ADMIN: "Class Admin",
    DEPARTMENT_ADMIN: "Department Admin",
    COLLEGE_ADMIN: "College Admin",
    SUPER_ADMIN: "Super Admin",
  };

  const humanRole = required ? roleLabels[required] ?? required : "an administrative";

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-lg flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 py-16 text-center text-[var(--text-primary)]">
      <section className="atelier-card w-full p-8 space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--status-danger)]">
          <ShieldAlert className="h-6 w-6" />
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
            Access restricted
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            This portal requires{" "}
            <span className="font-semibold text-[var(--text-primary)]">{humanRole}</span>{" "}
            privileges for Priyadarshini Bhagwati College of Engineering. Sign in with an authorized account or contact your campus administrator.
          </p>
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard"
            className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
          >
            Back to dashboard
          </Link>
          <Link
            href="/library"
            className="inline-flex items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)]"
          >
            Browse library
          </Link>
        </div>
      </section>
    </main>
  );
}
