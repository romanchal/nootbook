import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCollegeBySlug } from "@/features/college/queries";
import {
  LibrarySearchClient,
  type SearchablePaper,
} from "@/components/college/library-search-client";

export const dynamic = "force-dynamic";

export default async function CollegeSearchPage({
  params,
}: {
  params: Promise<{ collegeSlug: string }>;
}) {
  const { collegeSlug } = await params;
  const college = await getCollegeBySlug(collegeSlug);
  if (!college) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from("resources")
    .select(`
      id, title, type, academicYear,
      subjects (name, code),
      departments (code, name),
      stages (
        type, label,
        semesters (
          number,
          years (number)
        )
      )
    `)
    .eq("collegeId", college.id)
    .eq("status", "APPROVED")
    .order("createdAt", { ascending: false });

  const items: SearchablePaper[] = (data ?? []).map((row: Record<string, unknown>) => {
    const subj = row.subjects as { name?: string; code?: string | null } | null;
    const dept = row.departments as { code?: string; name?: string } | null;
    const stage = row.stages as {
      type?: "TERM" | "SEMESTER_EXAM";
      label?: string;
      semesters?: { number?: number; years?: { number?: number } | null } | null;
    } | null;

    return {
      id: String(row.id),
      title: String(row.title),
      type: String(row.type),
      academicYear: row.academicYear ? String(row.academicYear) : null,
      deptCode: dept?.code ?? "GEN",
      deptName: dept?.name ?? "Department",
      yearNumber: stage?.semesters?.years?.number ?? null,
      semNumber: stage?.semesters?.number ?? null,
      stageType: stage?.type ?? null,
      stageLabel: stage?.label ?? null,
      subjectName: subj?.name ?? "Subject",
      subjectCode: subj?.code ?? null,
    };
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="space-y-2">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[12px] font-medium text-[#475569]">
          <Link href={`/c/${college.slug}/library`} className="hover:text-[#1d4ed8]">
            Library
          </Link>
          <span>/</span>
          <span className="text-[#0f172a]">Search</span>
        </nav>
        <h1 className="font-heading text-[32px] font-bold leading-tight text-[#0f172a]">
          Search academic resources
        </h1>
      </div>

      <LibrarySearchClient
        collegeSlug={college.slug}
        totalYears={college.total_years}
        items={items}
      />
    </main>
  );
}
