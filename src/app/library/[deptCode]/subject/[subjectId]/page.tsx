import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAppUser } from "@/features/auth/guards";
import { getSubjectResources } from "@/features/library/queries";
import { getUserBookmarkedResourceIds } from "@/features/library/bookmarks";
import { formatFileSize, RESOURCE_TYPE_META } from "@/features/library/format";
import { ResourceDownloadButton } from "@/features/library/download-button";
import { BookmarkButton } from "@/features/library/bookmark-button";
import { ReportResourceButton } from "@/features/library/report-button";
import { ExamPaperModalTrigger } from "@/features/library/exam-paper-modal";
import { AppNavbar } from "@/components/layout/app-navbar";
import type { ResourceType } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

interface SubjectPageProps {
  params: Promise<{ deptCode: string; subjectId: string }>;
  searchParams: Promise<{ type?: string }>;
}

export default async function SubjectPage({ params, searchParams }: SubjectPageProps) {
  const user = await requireAppUser();
  const { deptCode, subjectId } = await params;
  const { type } = await searchParams;

  if (!user.collegeId) {
    notFound();
  }

  const selectedType =
    type && type in RESOURCE_TYPE_META ? (type as ResourceType) : undefined;
  const [result, bookmarkedIds] = await Promise.all([
    getSubjectResources(user.collegeId, subjectId, selectedType),
    getUserBookmarkedResourceIds(user.collegeId, user.id),
  ]);

  if (!result) {
    notFound();
  }

  const bookmarkedSet = new Set(bookmarkedIds);
  const { subject, resources } = result;
  const department = subject.department;
  const classRecord = subject.class;

  const filterTabs: Array<{ type: ResourceType | "ALL"; label: string }> = [
    { type: "ALL", label: "All resources" },
    { type: "OLD_PAPER", label: "Exam papers" },
    { type: "PAPER", label: "Term papers" },
    { type: "PYQ", label: "Semester PYQs" },
    { type: "NOTES", label: "Lecture notes" },
    { type: "LAB_MANUAL", label: "Lab manuals" },
    { type: "PRACTICAL_FILE", label: "Practicals" },
    { type: "ASSIGNMENT", label: "Assignments" },
  ];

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
          <Link
            href={`/library/${department.code.toLowerCase()}/sem/${classRecord.semester}`}
            className="hover:text-[var(--text-primary)]"
          >
            Sem {classRecord.semester}
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-semibold text-[var(--text-primary)]">{subject.name}</span>
        </nav>

        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-hairline)] pb-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              {subject.name}
            </h1>
            <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
              {subject.code ? `${subject.code} · ` : ""}Semester {classRecord.semester} · {department.name}. Term question papers, syllabus, and verified study notes.
            </p>
          </div>

          <Link
            href={`/library/upload?subjectId=${subject.id}&deptCode=${deptCode}`}
            className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold hover:bg-[var(--accent-hover)] shrink-0"
          >
            Upload resource
          </Link>
        </section>

        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar text-sm">
          {filterTabs.map((tab) => {
            const isActive = tab.type === "ALL" ? !selectedType : selectedType === tab.type;
            const href =
              tab.type === "ALL"
                ? `/library/${deptCode.toLowerCase()}/subject/${subjectId}`
                : `/library/${deptCode.toLowerCase()}/subject/${subjectId}?type=${tab.type}`;

            return (
              <Link
                key={tab.type}
                href={href}
                className={`inline-flex shrink-0 items-center rounded-[var(--radius-inner)] px-3.5 py-1.5 font-medium transition-colors ${
                  isActive
                    ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                    : "border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        <section className="space-y-4">
          {resources.length === 0 ? (
            <div className="atelier-card p-12 text-center space-y-2">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                No {selectedType ? RESOURCE_TYPE_META[selectedType]?.label.toLowerCase() : "materials"} found
              </h2>
              <p className="mx-auto max-w-md text-sm text-[var(--text-secondary)]">
                Upload previous year exam papers or notes for this subject. All submissions are moderated before publication.
              </p>
            </div>
          ) : (
            resources.map((res) => {
              const meta = RESOURCE_TYPE_META[res.type];
              const isPdf =
                res.fileName.endsWith(".pdf") || res.mimeType === "application/pdf";
              const paperUrl = res.fileKey.startsWith("papers/")
                ? `/${res.fileKey}`
                : "/papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf";

              return (
                <article key={res.id} className="atelier-card flex flex-col gap-4 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
                      <span className="rounded-[var(--radius-badge)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] px-2.5 py-0.5 font-medium text-[var(--text-primary)]">
                        {meta.label}
                      </span>
                      {res.examType && <span>{res.examType}</span>}
                      {res.academicYear && (
                        <span className="tabular-nums">{res.academicYear}</span>
                      )}
                      {res.verifiedBadge && (
                        <span className="font-medium text-[var(--status-success)]">
                          Verified
                        </span>
                      )}
                    </div>

                    <span className="text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                      {formatFileSize(res.fileSize)}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                      {res.title}
                    </h3>
                    {res.description && (
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {res.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-sm text-[var(--text-secondary)]">
                      Uploader: <span className="font-medium text-[var(--text-primary)]">{res.uploader.name}</span>
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      <ExamPaperModalTrigger paperId={res.id} buttonLabel="Inspect paper" />

                      <Link
                        href={`/library/paper/${res.id}`}
                        className="inline-flex items-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)]"
                      >
                        Print sheet
                      </Link>

                      {isPdf && (
                        <a
                          href={paperUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)]"
                        >
                          Original PDF
                        </a>
                      )}

                      <BookmarkButton
                        resourceId={res.id}
                        initialBookmarked={bookmarkedSet.has(res.id)}
                        size="icon-sm"
                      />
                      <ReportResourceButton resourceId={res.id} />
                      <ResourceDownloadButton
                        resourceId={res.id}
                        initialDownloads={res.downloadCount}
                        fileName={res.fileName}
                      />
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
}
