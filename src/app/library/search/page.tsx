import Link from "next/link";
import { requireAppUser } from "@/features/auth/guards";
import { searchCollegeResources, getSearchFilterOptions } from "@/features/library/search";
import { getUserBookmarkedResourceIds } from "@/features/library/bookmarks";
import { SearchInterface } from "@/features/library/search-interface";
import { AppNavbar } from "@/components/layout/app-navbar";
import type { ResourceType } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    dept?: string;
    sem?: string;
    type?: string;
    verified?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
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
            No college profile is associated with your account.
          </p>
        </main>
      </div>
    );
  }

  const resolvedParams = await searchParams;
  const q = resolvedParams.q?.trim() || "";
  const deptCode = resolvedParams.dept?.trim() || "";
  const semester = resolvedParams.sem ? parseInt(resolvedParams.sem, 10) : undefined;
  const type = resolvedParams.type ? (resolvedParams.type as ResourceType) : undefined;
  const verifiedOnly = resolvedParams.verified === "true";

  const [searchResponse, filterOptions, bookmarkedIds] = await Promise.all([
    searchCollegeResources(collegeId, {
      query: q || undefined,
      deptCode: deptCode || undefined,
      semester: semester && !isNaN(semester) ? semester : undefined,
      type,
      verifiedOnly,
    }),
    getSearchFilterOptions(collegeId),
    getUserBookmarkedResourceIds(collegeId, user.id),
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
          <Link href="/dashboard" className="hover:text-[var(--text-primary)]">
            Dashboard
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <Link href="/library" className="hover:text-[var(--text-primary)]">
            Library
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-semibold text-[var(--text-primary)]">Search</span>
        </nav>

        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-hairline)] pb-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              Academic resource search
            </h1>
            <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
              Query past exam papers, lecture notes, and practical manuals across departments and semesters.
            </p>
          </div>

          <Link
            href="/library/bookmarks"
            className="inline-flex items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)] shrink-0"
          >
            Saved bookmarks
          </Link>
        </section>

        <SearchInterface
          initialQuery={q}
          initialDept={deptCode}
          initialSem={semester}
          initialType={type}
          initialVerified={verifiedOnly}
          results={searchResponse.items}
          total={searchResponse.total}
          durationMs={searchResponse.durationMs}
          filterOptions={filterOptions}
          bookmarkedIds={bookmarkedIds}
        />
      </main>
    </div>
  );
}
