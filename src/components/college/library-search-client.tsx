"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface SearchablePaper {
  id: string;
  title: string;
  type: string;
  academicYear: string | null;
  deptCode: string;
  deptName: string;
  yearNumber: number | null;
  semNumber: number | null;
  stageType: "TERM" | "SEMESTER_EXAM" | null;
  stageLabel: string | null;
  subjectName: string;
  subjectCode: string | null;
}

interface LibrarySearchClientProps {
  collegeSlug: string;
  totalYears: number;
  items: SearchablePaper[];
}

export function LibrarySearchClient({
  collegeSlug,
  totalYears,
  items,
}: LibrarySearchClientProps) {
  const [query, setQuery] = useState("");
  const [yearFilter, setYearFilter] = useState<string>("");
  const [semFilter, setSemFilter] = useState<string>("");
  const [stageTypeFilter, setStageTypeFilter] = useState<string>("");
  const [resourceTypeFilter, setResourceTypeFilter] = useState<string>("");

  const isTermSelected = stageTypeFilter === "TERM";

  function handleStageTypeChange(nextStageType: string) {
    setStageTypeFilter(nextStageType);
    // PYQ filter disabled when Stage type = Term
    if (nextStageType === "TERM" && resourceTypeFilter === "PYQ") {
      setResourceTypeFilter("");
    }
  }

  function resetFilters() {
    setQuery("");
    setYearFilter("");
    setSemFilter("");
    setStageTypeFilter("");
    setResourceTypeFilter("");
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (q) {
        const hay = `${item.title} ${item.subjectName} ${item.subjectCode ?? ""} ${item.deptCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (yearFilter && String(item.yearNumber ?? "") !== yearFilter) return false;
      if (semFilter && String(item.semNumber ?? "") !== semFilter) return false;
      if (stageTypeFilter && item.stageType !== stageTypeFilter) return false;
      if (resourceTypeFilter && item.type !== resourceTypeFilter) return false;
      return true;
    });
  }, [items, query, yearFilter, semFilter, stageTypeFilter, resourceTypeFilter]);

  const yearsList = Array.from({ length: totalYears }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
              Search
            </label>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Subject name, code, or title"
              className="h-9 w-full rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
              Year
            </label>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="h-9 w-full rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
            >
              <option value="">All years</option>
              {yearsList.map((y) => (
                <option key={y} value={String(y)}>
                  Year {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
              Semester
            </label>
            <select
              value={semFilter}
              onChange={(e) => setSemFilter(e.target.value)}
              className="h-9 w-full rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
            >
              <option value="">All semesters</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 items-end">
          <div>
            <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
              Stage type
            </label>
            <select
              value={stageTypeFilter}
              onChange={(e) => handleStageTypeChange(e.target.value)}
              className="h-9 w-full rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
            >
              <option value="">All stages</option>
              <option value="TERM">Term (Term 1 / Term 2)</option>
              <option value="SEMESTER_EXAM">Semester Exam</option>
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
              Resource type
            </label>
            <select
              value={resourceTypeFilter}
              onChange={(e) => setResourceTypeFilter(e.target.value)}
              className="h-9 w-full rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
            >
              <option value="">All types</option>
              <option value="PAPER">Paper</option>
              <option value="ASSIGNMENT">Assignment</option>
              <option value="PYQ" disabled={isTermSelected}>
                PYQ {isTermSelected ? "(Semester Exam only)" : ""}
              </option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[14px] font-medium text-[#475569]">
              {filtered.length} {filtered.length === 1 ? "result" : "results"}
            </span>
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Clear filters
            </Button>
          </div>
        </div>
      </div>

      {/* Results or Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 space-y-3">
          <h2 className="font-heading text-[16px] font-semibold text-[#0f172a]">
            No matching resources found
          </h2>
          <p className="text-[14px] text-[#475569]">
            Try clearing the year or stage filter, searching by subject code, or uploading a missing paper.
          </p>
          <div className="flex items-center gap-3 pt-1">
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Reset filters
            </Button>
            <Link href={`/c/${collegeSlug}/library/upload`}>
              <Button size="sm">Upload paper</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Link
              key={item.id}
              href={`/c/${collegeSlug}/library/paper/${item.id}`}
              className="group flex flex-col justify-between gap-4 rounded-[12px] border border-[#e2e8f0] bg-white p-4 transition-shadow hover:shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary">{item.type}</Badge>
                  <span className="text-[12px] font-medium text-[#475569]">
                    {item.deptCode}
                  </span>
                </div>
                <h2 className="font-heading text-[16px] font-semibold text-[#0f172a] group-hover:text-[#1d4ed8] transition-colors">
                  {item.title}
                </h2>
                <p className="text-[14px] text-[#475569]">
                  {item.subjectName}
                  {item.subjectCode ? ` (${item.subjectCode})` : ""}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-[#e2e8f0] text-[12px] font-medium text-[#475569]">
                <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>
                  {item.yearNumber ? `Year ${item.yearNumber}` : "Curriculum"}
                  {item.semNumber ? ` · Sem ${item.semNumber}` : ""}
                  {item.stageLabel ? ` · ${item.stageLabel}` : ""}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
