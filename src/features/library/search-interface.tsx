"use client";

import { useTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import { formatFileSize, RESOURCE_TYPE_META } from "@/features/library/format";
import { ResourceDownloadButton } from "@/features/library/download-button";
import { BookmarkButton } from "@/features/library/bookmark-button";
import type { ResourceType } from "@/generated/prisma/client";
import type { SearchResultItem } from "./search";

interface SearchFilterOptions {
  departments: Array<{ code: string; name: string }>;
  semesters: number[];
  resourceTypes: ResourceType[];
}

interface SearchInterfaceProps {
  initialQuery?: string;
  initialDept?: string;
  initialSem?: number;
  initialType?: ResourceType;
  initialVerified?: boolean;
  results: SearchResultItem[];
  total: number;
  durationMs: number;
  filterOptions: SearchFilterOptions;
  bookmarkedIds: string[];
}

export function SearchInterface({
  initialQuery = "",
  initialDept = "",
  initialSem,
  initialType,
  initialVerified = false,
  results,
  total,
  durationMs,
  filterOptions,
  bookmarkedIds,
}: SearchInterfaceProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const bookmarkedSet = new Set(bookmarkedIds);

  function updateFilter(updates: Record<string, string | number | boolean | null | undefined>) {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "" || value === false) {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = formData.get("q") as string;
    updateFilter({ q: q?.trim() || null });
  }

  function handleReset() {
    startTransition(() => {
      router.push(pathname);
    });
  }

  const hasActiveFilters = Boolean(
    initialQuery || initialDept || initialSem || initialType || initialVerified,
  );

  return (
    <div className="space-y-6">
      {/* Search Input Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex items-center gap-2 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1.5 shadow-[var(--shadow-surface)] focus-within:border-[var(--border-focus)]"
      >
        <Search className="ml-2.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
        <input
          type="search"
          name="q"
          defaultValue={initialQuery}
          placeholder="Search by subject, title (e.g. DBMS, DSA), unit, exam, or tag..."
          aria-label="Search resources"
          className="h-9 w-full bg-transparent px-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />
        <button
          type="submit"
          disabled={isPending}
          className="btn-primary h-9 shrink-0 rounded-[var(--radius-inner)] px-4 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
        >
          {isPending ? "Searching..." : "Search"}
        </button>
      </form>

      {/* Open-Canvas Filter Bar */}
      <div className="flex flex-wrap items-end gap-4 border-y border-[var(--border-hairline)] py-4">
        <div className="flex-1 min-w-[160px]">
          <label
            htmlFor="filter-dept"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Department
          </label>
          <select
            id="filter-dept"
            value={initialDept}
            onChange={(e) => updateFilter({ dept: e.target.value || null })}
            className="h-9 w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--border-focus)]"
          >
            <option value="">All departments</option>
            {filterOptions.departments.map((d) => (
              <option key={d.code} value={d.code}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>
        </div>

        <div className="w-36">
          <label
            htmlFor="filter-sem"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Semester
          </label>
          <select
            id="filter-sem"
            value={initialSem ?? ""}
            onChange={(e) => updateFilter({ sem: e.target.value ? Number(e.target.value) : null })}
            className="h-9 w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--border-focus)]"
          >
            <option value="">All semesters</option>
            {filterOptions.semesters.map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 min-w-[170px]">
          <label
            htmlFor="filter-type"
            className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
          >
            Category
          </label>
          <select
            id="filter-type"
            value={initialType ?? ""}
            onChange={(e) => updateFilter({ type: (e.target.value as ResourceType) || null })}
            className="h-9 w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--border-focus)]"
          >
            <option value="">All categories</option>
            {filterOptions.resourceTypes.map((t) => (
              <option key={t} value={t}>
                {RESOURCE_TYPE_META[t]?.label ?? t}
              </option>
            ))}
          </select>
        </div>

        <label className="flex h-9 cursor-pointer items-center gap-2 select-none text-sm text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={initialVerified}
            onChange={(e) => updateFilter({ verified: e.target.checked ? "true" : null })}
            className="h-4 w-4 rounded border-[var(--border-hairline)] accent-[var(--accent-primary)]"
          />
          <span>Verified only</span>
        </label>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="h-9 text-sm font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Results Meta */}
      <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] tabular-nums">
        <span>
          Found <strong className="font-semibold text-[var(--text-primary)]">{total}</strong>{" "}
          {total === 1 ? "resource" : "resources"}
        </span>
        <span>{durationMs} ms</span>
      </div>

      {/* Results List */}
      <div className="space-y-4">
        {results.length === 0 ? (
          <div className="atelier-card p-12 text-center space-y-3">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              No resources matched your search
            </h3>
            <p className="mx-auto max-w-sm text-sm text-[var(--text-secondary)]">
              Try adjusting your query, selecting a different department, or clearing the verified-only filter.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)] cursor-pointer"
              >
                Reset all filters
              </button>
            )}
          </div>
        ) : (
          results.map((item) => {
            const typeMeta = RESOURCE_TYPE_META[item.type];
            const isBookmarked = bookmarkedSet.has(item.id);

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
                    {item.academicYear && <span className="tabular-nums">{item.academicYear}</span>}
                    {item.verifiedBadge && (
                      <span className="font-medium text-[var(--status-success)]">Verified</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs tabular-nums text-[var(--text-secondary)]">
                      {formatFileSize(item.fileSize)}
                    </span>
                    <BookmarkButton
                      resourceId={item.id}
                      initialBookmarked={isBookmarked}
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
                      className="font-medium text-[var(--text-primary)] hover:underline"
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
          })
        )}
      </div>
    </div>
  );
}
