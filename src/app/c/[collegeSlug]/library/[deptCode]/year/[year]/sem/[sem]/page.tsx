import Link from "next/link";
import { notFound } from "next/navigation";
import { StageStepperClient } from "@/components/college/stage-stepper-client";
import { getCollegeBySlug, getSemesterStagesRls } from "@/features/college/queries";

export const dynamic = "force-dynamic";

export default async function SemesterPage({
  params,
  searchParams,
}: {
  params: Promise<{
    collegeSlug: string;
    deptCode: string;
    year: string;
    sem: string;
  }>;
  searchParams: Promise<{ stage?: string }>;
}) {
  const { collegeSlug, deptCode, year, sem } = await params;
  const { stage } = await searchParams;

  const yearNum = Number(year);
  const semNum = Number(sem);
  if (!Number.isInteger(yearNum) || !Number.isInteger(semNum)) notFound();

  const college = await getCollegeBySlug(collegeSlug);
  if (!college) notFound();

  const data = await getSemesterStagesRls(college.id, deptCode, yearNum, semNum);
  if (!data) notFound();

  const initialSeq = stage ? Number(stage) : 1;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="space-y-2">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#475569]"
        >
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
          <Link
            href={`/c/${college.slug}/library/${deptCode.toLowerCase()}/year/${data.year.number}`}
            className="hover:text-[#1d4ed8]"
          >
            Year {data.year.number}
          </Link>
          <span>/</span>
          <span className="text-[#0f172a]">Semester {data.semester.number}</span>
        </nav>

        <h1 className="font-heading text-[32px] font-bold leading-tight text-[#0f172a]">
          {data.department.name} · Year {data.year.number} · Semester {data.semester.number}
        </h1>
      </div>

      <StageStepperClient
        collegeSlug={college.slug}
        deptCode={data.department.code}
        yearNumber={data.year.number}
        semNumber={data.semester.number}
        stages={data.stages}
        initialSequence={Number.isInteger(initialSeq) ? initialSeq : 1}
      />
    </main>
  );
}
