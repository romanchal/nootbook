import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getCollegeBySlug, getDepartmentYearsRls } from "@/features/college/queries";

export const dynamic = "force-dynamic";

export default async function DepartmentYearsPage({
  params,
}: {
  params: Promise<{ collegeSlug: string; deptCode: string }>;
}) {
  const { collegeSlug, deptCode } = await params;
  const college = await getCollegeBySlug(collegeSlug);
  if (!college) notFound();

  const data = await getDepartmentYearsRls(college.id, deptCode);
  if (!data) notFound();

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-12">
      <div className="space-y-2">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[12px] font-medium text-[#475569]">
          <Link href={`/c/${college.slug}/library`} className="hover:text-[#1d4ed8]">
            Library
          </Link>
          <span>/</span>
          <span className="text-[#0f172a]">{data.department.code}</span>
        </nav>
        <h1 className="font-heading text-[32px] font-bold leading-tight text-[#0f172a]">
          {data.department.name}
        </h1>
        <p className="text-[14px] text-[#475569]">
          Choose an academic year to view its semesters.
        </p>
      </div>

      {data.years.length === 0 ? (
        <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 text-[14px] text-[#475569]">
          No active years configured for this department yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.years.map((yr) => (
            <Link
              key={yr.id}
              href={`/c/${college.slug}/library/${deptCode.toLowerCase()}/year/${yr.number}`}
              className="institutional-card institutional-card-interactive group flex flex-col justify-between gap-4 p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
            >
              <h2 className="font-heading text-[16px] font-semibold text-[#0f172a] group-hover:text-[#1d4ed8] transition-colors">
                Year {yr.number}
              </h2>
              <div className="institutional-card-footer flex items-center justify-between gap-2 text-[12px] font-medium text-[#475569]">
                <span>{yr.semesterCount || 2} semesters</span>
                <ArrowRight className="h-4 w-4 text-[#475569] group-hover:text-[#1d4ed8] transition-colors" strokeWidth={1.75} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
