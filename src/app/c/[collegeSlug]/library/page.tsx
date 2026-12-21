import Link from "next/link";
import { notFound } from "next/navigation";
import { Search, Upload, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CollegeLogo } from "@/components/college/college-logo";
import { getCollegeBySlug, getCollegeDepartmentsRls } from "@/features/college/queries";

export const dynamic = "force-dynamic";

export default async function CollegeLibraryPage({
  params,
}: {
  params: Promise<{ collegeSlug: string }>;
}) {
  const { collegeSlug } = await params;
  const college = await getCollegeBySlug(collegeSlug);
  if (!college) notFound();

  const departments = await getCollegeDepartmentsRls(college.id);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <nav aria-label="Breadcrumb" className="text-[12px] font-medium text-[#475569]">
            <span>Library</span>
          </nav>
          <div className="flex items-center gap-3.5">
            <CollegeLogo name={college.name} slug={college.slug} size="lg" />
            <div>
              <h1 className="font-heading text-[32px] font-bold leading-tight text-[#0f172a]">
                Departments
              </h1>
              <p className="text-[14px] text-[#475569]">
                Select an engineering department to browse years, semesters, and stage-wise papers.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link href={`/c/${college.slug}/library/search`}>
            <Button variant="outline">
              <Search className="h-4 w-4" strokeWidth={1.75} />
              <span>Search</span>
            </Button>
          </Link>
          <Link href={`/c/${college.slug}/library/upload`}>
            <Button>
              <Upload className="h-4 w-4" strokeWidth={1.75} />
              <span>Upload</span>
            </Button>
          </Link>
        </div>
      </div>

      {departments.length === 0 ? (
        <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 text-[14px] text-[#475569]">
          No departments found for your campus access. Ensure you are signed in with a campus account.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {departments.slice(0, 6).map((dept) => (
            <Link
              key={dept.id}
              href={`/c/${college.slug}/library/${dept.code.toLowerCase()}`}
              className="institutional-card institutional-card-interactive group flex flex-col justify-between gap-4 p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
            >
              <div className="space-y-2.5">
                <Badge variant="secondary">{dept.code}</Badge>
                <h2 className="font-heading text-[16px] font-semibold text-[#0f172a] group-hover:text-[#1d4ed8] transition-colors">
                  {dept.name}
                </h2>
              </div>
              <div className="institutional-card-footer flex items-center justify-between gap-2 text-[12px] font-medium text-[#475569]">
                <span>
                  {dept.yearCount || college.total_years} years · 2 semesters per year
                </span>
                <ArrowRight className="h-4 w-4 text-[#475569] group-hover:text-[#1d4ed8] transition-colors" strokeWidth={1.75} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
