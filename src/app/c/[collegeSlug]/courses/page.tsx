import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCollegeBySlug } from "@/features/college/queries";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function CollegeCoursesPage({
  params,
}: {
  params: Promise<{ collegeSlug: string }>;
}) {
  const { collegeSlug } = await params;
  const college = await getCollegeBySlug(collegeSlug);
  if (!college) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from("campus_courses")
    .select("id, title, code, instructor, semester, department_code, summary")
    .eq("college_id", college.id)
    .order("semester", { ascending: true });

  const courses = data ?? [];

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="font-heading text-[32px] font-bold leading-tight text-[#0f172a]">
          Courses
        </h1>
        <p className="text-[14px] text-[#475569]">
          Semester subject offerings and faculty curriculum guides for {college.name}.
        </p>
      </div>

      {courses.length === 0 ? (
        <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 text-[14px] text-[#475569]">
          No courses listed for this campus yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course: Record<string, unknown>) => (
            <div
              key={String(course.id)}
              className="flex flex-col justify-between gap-4 rounded-[12px] border border-[#e2e8f0] bg-white p-6"
            >
              <div className="space-y-2">
                <Badge variant="secondary">{String(course.code)}</Badge>
                <h2 className="font-heading text-[16px] font-semibold text-[#0f172a]">
                  {String(course.title)}
                </h2>
                <p className="text-[14px] leading-[1.5] text-[#475569]">
                  {String(course.summary)}
                </p>
              </div>
              <p className="text-[12px] font-medium text-[#475569] pt-2 border-t border-[#e2e8f0]">
                {String(course.department_code)} · Semester {Number(course.semester)} ·{" "}
                {String(course.instructor)}
              </p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
