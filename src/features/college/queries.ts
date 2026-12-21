import { createClient } from "@/lib/supabase/server";

export interface CollegeSummary {
  id: string;
  name: string;
  slug: string;
  city: string;
  total_years: number;
}

export interface StageResourceItem {
  id: string;
  type: string;
  title: string;
  file_url: string | null;
  fileKey: string;
  fileName: string;
  academicYear: string | null;
  createdAt: string;
}

export interface StageOfferingItem {
  id: string;
  subject_id: string;
  subjects: {
    id: string;
    name: string;
    code: string | null;
  } | null;
  resources: StageResourceItem[];
}

export interface SemesterStageItem {
  id: string;
  sequence: number;
  type: "TERM" | "SEMESTER_EXAM";
  label: string;
  subject_offerings: StageOfferingItem[];
}

export async function getCollegeBySlug(collegeSlug: string): Promise<CollegeSummary | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("colleges")
    .select("id, name, slug, city, total_years")
    .eq("slug", collegeSlug)
    .single();

  if (!data) return null;
  return {
    id: String(data.id),
    name: String(data.name),
    slug: String(data.slug),
    city: data.city ? String(data.city) : "Nagpur",
    total_years: typeof data.total_years === "number" ? data.total_years : 4,
  };
}

export async function getCollegeDepartmentsRls(collegeId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("departments")
    .select("id, code, name, active, years(id, number, archived_at)")
    .eq("collegeId", collegeId)
    .order("code", { ascending: true });

  return (data ?? []).map((d: Record<string, unknown>) => {
    const yearsArr = (d.years as Array<{ id: string; number: number; archived_at: string | null }> | undefined) ?? [];
    const activeYears = yearsArr.filter((y) => !y.archived_at);
    return {
      id: String(d.id),
      code: String(d.code),
      name: String(d.name),
      active: Boolean(d.active),
      yearCount: activeYears.length,
    };
  });
}

export async function getDepartmentYearsRls(collegeId: string, deptCode: string) {
  const supabase = await createClient();
  const { data: dept } = await supabase
    .from("departments")
    .select("id, code, name")
    .eq("collegeId", collegeId)
    .eq("code", deptCode.toUpperCase())
    .single();

  if (!dept) return null;

  const { data: years } = await supabase
    .from("years")
    .select("id, number, archived_at, semesters(id, number)")
    .eq("college_id", collegeId)
    .eq("department_id", dept.id)
    .is("archived_at", null)
    .order("number", { ascending: true });

  return {
    department: {
      id: String(dept.id),
      code: String(dept.code),
      name: String(dept.name),
    },
    years: (years ?? []).map((y: Record<string, unknown>) => ({
      id: String(y.id),
      number: Number(y.number),
      semesterCount: Array.isArray(y.semesters) ? y.semesters.length : 0,
    })),
  };
}

export async function getYearSemestersRls(
  collegeId: string,
  deptCode: string,
  yearNumber: number,
) {
  const supabase = await createClient();
  const { data: dept } = await supabase
    .from("departments")
    .select("id, code, name")
    .eq("collegeId", collegeId)
    .eq("code", deptCode.toUpperCase())
    .single();

  if (!dept) return null;

  const { data: year } = await supabase
    .from("years")
    .select("id, number")
    .eq("college_id", collegeId)
    .eq("department_id", dept.id)
    .eq("number", yearNumber)
    .is("archived_at", null)
    .single();

  if (!year) return null;

  const { data: semesters } = await supabase
    .from("semesters")
    .select("id, number, stages(id, sequence, type, label)")
    .eq("college_id", collegeId)
    .eq("year_id", year.id)
    .order("number", { ascending: true });

  return {
    department: { id: String(dept.id), code: String(dept.code), name: String(dept.name) },
    year: { id: String(year.id), number: Number(year.number) },
    semesters: (semesters ?? []).map((s: Record<string, unknown>) => ({
      id: String(s.id),
      number: Number(s.number),
      stageCount: Array.isArray(s.stages) ? s.stages.length : 0,
    })),
  };
}

export async function getSemesterStagesRls(
  collegeId: string,
  deptCode: string,
  yearNumber: number,
  semNumber: number,
) {
  const supabase = await createClient();
  const { data: dept } = await supabase
    .from("departments")
    .select("id, code, name")
    .eq("collegeId", collegeId)
    .eq("code", deptCode.toUpperCase())
    .single();

  if (!dept) return null;

  const { data: year } = await supabase
    .from("years")
    .select("id, number")
    .eq("college_id", collegeId)
    .eq("department_id", dept.id)
    .eq("number", yearNumber)
    .is("archived_at", null)
    .single();

  if (!year) return null;

  const { data: semester } = await supabase
    .from("semesters")
    .select("id, number")
    .eq("college_id", collegeId)
    .eq("year_id", year.id)
    .eq("number", semNumber)
    .single();

  if (!semester) return null;

  const { data: stages } = await supabase
    .from("stages")
    .select(`
      id, sequence, type, label,
      subject_offerings (
        id, subject_id,
        subjects (id, name, code),
        resources (id, type, title, file_url, fileKey, fileName, academicYear, createdAt)
      )
    `)
    .eq("college_id", collegeId)
    .eq("semester_id", semester.id)
    .order("sequence", { ascending: true });

  return {
    department: { id: String(dept.id), code: String(dept.code), name: String(dept.name) },
    year: { id: String(year.id), number: Number(year.number) },
    semester: { id: String(semester.id), number: Number(semester.number) },
    stages: ((stages ?? []) as unknown as SemesterStageItem[]).map((st) => ({
      ...st,
      subject_offerings: (st.subject_offerings ?? []).map((off) => ({
        ...off,
        // Enforce stage rule at read boundary too: never leak PYQ inside TERM stage
        resources:
          st.type === "TERM"
            ? (off.resources ?? []).filter((r) => r.type !== "PYQ")
            : (off.resources ?? []),
      })),
    })),
  };
}
