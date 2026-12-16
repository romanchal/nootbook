import Link from "next/link";
import { requireAppUser } from "@/features/auth/guards";
import { getUserBookmarks } from "@/features/library/bookmarks";
import { formatFileSize, RESOURCE_TYPE_META } from "@/features/library/format";
import { ResourceDownloadButton } from "@/features/library/download-button";
import { BookmarkButton } from "@/features/library/bookmark-button";
import { AppNavbar } from "@/components/layout/app-navbar";
import type { ResourceType } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

export default async function BookmarksPage() {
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

  const bookmarks = await getUserBookmarks(collegeId, user.id);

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
          <span className="font-semibold text-[var(--text-primary)]">Saved bookmarks</span>
        </nav>

        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-hairline)] pb-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              Saved bookmarks
            </h1>
            <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
              Your saved question papers, practical files, and revision sheets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/library/search"
              className="inline-flex items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)]"
            >
              Search library
            </Link>
            <Link
              href="/library"
              className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold hover:bg-[var(--accent-hover)]"
            >
              Browse all
            </Link>
          </div>
        </section>

        {bookmarks.length === 0 ? (
          <section className="atelier-card p-12 text-center space-y-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              No bookmarked resources yet
            </h2>
            <p className="mx-auto max-w-md text-sm text-[var(--text-secondary)]">
              Save university papers, lecture notes, and lab manuals for quick revision before exams.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                href="/library"
                className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold hover:bg-[var(--accent-hover)]"
              >
                Browse library
              </Link>
              <Link
                href="/library/search"
                className="inline-flex items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)]"
              >
                Search resources
              </Link>
            </div>
          </section>
        ) : (
          <section className="space-y-4">
            <div className="text-sm text-[var(--text-secondary)] tabular-nums">
              {bookmarks.length} {bookmarks.length === 1 ? "saved resource" : "saved resources"}
            </div>

            {bookmarks.map((item) => {
              const typeMeta = RESOURCE_TYPE_META[item.type as ResourceType];

              return (
                <article key={item.id} className="atelier-card flex flex-col gap-4 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
                      <span className="rounded-[var(--radius-badge)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] px-2.5 py-0.5 font-medium text-[var(--text-primary)]">
                        {typeMeta?.label ?? item.type}
                      </span>
                      <span className="tabular-nums">
                        {item.department.code} · Sem {item.class.semester}
                      </span>
                      {item.academicYear && (
                        <span className="tabular-nums">{item.academicYear}</span>
                      )}
                      {item.verifiedBadge && (
                        <span className="font-medium text-[var(--status-success)]">
                          Verified
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                        {formatFileSize(item.fileSize)}
                      </span>
                      <BookmarkButton
                        resourceId={item.id}
                        initialBookmarked={true}
                        size="icon-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <div className="mt-1 text-sm text-[var(--text-secondary)]">
                      <Link
                        href={`/library/${item.department.code.toLowerCase()}/subject/${item.subject.id}`}
                        className="hover:underline font-medium text-[var(--text-primary)]"
                      >
                        {item.subject.name}
                        {item.subject.code ? ` (${item.subject.code})` : ""}
                      </Link>
                    </div>
                    {item.description && (
                      <p className="mt-1 text-sm text-[var(--text-secondary)] line-clamp-2">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                    <span className="text-sm text-[var(--text-secondary)]">
                      Uploaded by{" "}
                      <span className="font-medium text-[var(--text-primary)]">
                        {item.uploader.name}
                      </span>
                    </span>

                    <ResourceDownloadButton
                      resourceId={item.id}
                      initialDownloads={item.downloadCount}
                      fileName={item.fileName}
                    />
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
