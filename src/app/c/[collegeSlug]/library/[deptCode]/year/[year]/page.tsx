import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getCollegeBySlug, getYearSemestersRls } from "@/features/college/queries";

export const dynamic = "force-dynamic";

export default async function YearSemestersPage({
  params,
}: {
  params: Promise<{ collegeSlug: string; deptCode: string; year: string }>;
}) {
  const { collegeSlug, deptCode, year } = await params;
  const yearNum = Number(year);
  if (!Number.isInteger(yearNum) || yearNum < 1 || yearNum > 8) notFound();

  const college = await getCollegeBySlug(collegeSlug);
  if (!college) notFound();

  const data = await getYearSemestersRls(college.id, deptCode, yearNum);
  if (!data) notFound();

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-12">
      <div className="space-y-2">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[12px] font-medium text-[#475569]">
          <Link href={`/c/${college.slug}/library`} className="hover:text-[#1d4ed8]">
            Library
          </Link>
          <span>/</span>
          <Link
            href={`/c/${college.slug}/library/${deptCode.toLowerCase()}`}
            className="hover:text-[#1d4ed8]"
          >
            {data.department.code}
          </Link>
          <span>/</span>
          <span className="text-[#0f172a]">Year {data.year.number}</span>
        </nav>
        <h1 className="font-heading text-[32px] font-bold leading-tight text-[#0f172a]">
          {data.department.code} · Year {data.year.number}
        </h1>
        <p className="text-[14px] text-[#475569]">
          Select a semester to open Term 1, Term 2, and Semester Exam resources.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {data.semesters.map((sem) => (
          <Link
            key={sem.id}
            href={`/c/${college.slug}/library/${deptCode.toLowerCase()}/year/${data.year.number}/sem/${sem.number}`}
            className="institutional-card institutional-card-interactive group flex flex-col justify-between gap-4 p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
          >
            <h2 className="font-heading text-[16px] font-semibold text-[#0f172a] group-hover:text-[#1d4ed8] transition-colors">
              Semester {sem.number}
            </h2>
            <div className="institutional-card-footer flex items-center justify-between gap-2 text-[12px] font-medium text-[#475569]">
              <span>{sem.stageCount || 3} stages · Term 1, Term 2, Semester Exam</span>
              <ArrowRight className="h-4 w-4 text-[#475569] group-hover:text-[#1d4ed8] transition-colors" strokeWidth={1.75} />
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
