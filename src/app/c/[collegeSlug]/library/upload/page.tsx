import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCollegeBySlug } from "@/features/college/queries";
import {
  LibraryUploadClient,
  type UploadHierarchyDept,
} from "@/components/college/library-upload-client";

export const dynamic = "force-dynamic";

export default async function CollegeUploadPage({
  params,
  searchParams,
}: {
  params: Promise<{ collegeSlug: string }>;
  searchParams: Promise<{
    dept?: string;
    year?: string;
    sem?: string;
    stage?: string;
  }>;
}) {
  const { collegeSlug } = await params;
  const sp = await searchParams;

  const college = await getCollegeBySlug(collegeSlug);
  if (!college) notFound();

  const supabase = await createClient();
  const { data: deptsData } = await supabase
    .from("departments")
    .select(`
      id, code, name,
      subjects (id, name, code),
      years (
        id, number, archived_at,
        semesters (
          id, number,
          stages (
            id, sequence, type, label,
            subject_offerings (
              subjects (id, name, code)
            )
          )
        )
      )
    `)
    .eq("collegeId", college.id)
    .order("code", { ascending: true });

  const departments: UploadHierarchyDept[] = (deptsData ?? []).map(
    (d: Record<string, unknown>) => {
      const rawYears = (d.years as Array<Record<string, unknown>> | undefined) ?? [];
      const activeYears = rawYears
        .filter((y) => !y.archived_at)
        .sort((a, b) => Number(a.number) - Number(b.number));

      return {
        id: String(d.id),
        code: String(d.code),
        name: String(d.name),
        allSubjects: ((d.subjects as Array<Record<string, unknown>> | undefined) ?? []).map(
          (sub) => ({
            id: String(sub.id),
            name: String(sub.name),
            code: sub.code ? String(sub.code) : null,
          }),
        ),
        years: activeYears.map((y) => ({
          id: String(y.id),
          number: Number(y.number),
          semesters: (
            (y.semesters as Array<Record<string, unknown>> | undefined) ?? []
          )
            .sort((a, b) => Number(a.number) - Number(b.number))
            .map((sem) => ({
              id: String(sem.id),
              number: Number(sem.number),
              stages: (
                (sem.stages as Array<Record<string, unknown>> | undefined) ?? []
              )
                .sort((a, b) => Number(a.sequence) - Number(b.sequence))
                .map((st) => ({
                  id: String(st.id),
                  sequence: Number(st.sequence),
                  type: st.type as "TERM" | "SEMESTER_EXAM",
                  label: String(st.label),
                  subjects: (
                    (st.subject_offerings as Array<{
                      subjects: { id: string; name: string; code: string | null } | null;
                    }> | undefined) ?? []
                  )
                    .map((off) => off.subjects)
                    .filter(
                      (s): s is { id: string; name: string; code: string | null } =>
                        Boolean(s),
                    ),
                })),
            })),
        })),
      };
    },
  );

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="space-y-2">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[12px] font-medium text-[#475569]">
          <Link href={`/c/${college.slug}/library`} className="hover:text-[#1d4ed8]">
            Library
          </Link>
          <span>/</span>
          <span className="text-[#0f172a]">Upload</span>
        </nav>
        <h1 className="font-heading text-[32px] font-bold leading-tight text-[#0f172a]">
          Upload academic resource
        </h1>
        <p className="text-[14px] text-[#475569]">
          Attach a PDF paper, assignment, or previous year question paper to a stage.
        </p>
      </div>

      <LibraryUploadClient
        collegeId={college.id}
        collegeSlug={college.slug}
        departments={departments}
        initialDeptCode={sp.dept}
        initialYear={sp.year ? Number(sp.year) : undefined}
        initialSem={sp.sem ? Number(sp.sem) : undefined}
        initialStageSeq={sp.stage ? Number(sp.stage) : undefined}
      />
    </main>
  );
}
