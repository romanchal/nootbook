"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { uploadStageResourceAction } from "@/features/college/actions";

export interface UploadHierarchyDept {
  id: string;
  code: string;
  name: string;
  years: Array<{
    id: string;
    number: number;
    semesters: Array<{
      id: string;
      number: number;
      stages: Array<{
        id: string;
        sequence: number;
        type: "TERM" | "SEMESTER_EXAM";
        label: string;
        subjects: Array<{ id: string; name: string; code: string | null }>;
      }>;
    }>;
  }>;
  allSubjects: Array<{ id: string; name: string; code: string | null }>;
}

interface LibraryUploadClientProps {
  collegeId: string;
  collegeSlug: string;
  departments: UploadHierarchyDept[];
  initialDeptCode?: string;
  initialYear?: number;
  initialSem?: number;
  initialStageSeq?: number;
}

export function LibraryUploadClient({
  collegeId,
  collegeSlug,
  departments,
  initialDeptCode,
  initialYear,
  initialSem,
  initialStageSeq,
}: LibraryUploadClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const defaultDept =
    departments.find(
      (d) => d.code.toLowerCase() === initialDeptCode?.toLowerCase(),
    ) ?? departments[0];

  const [deptId, setDeptId] = useState(defaultDept?.id ?? "");

  const currentDept = useMemo(
    () => departments.find((d) => d.id === deptId) ?? departments[0],
    [departments, deptId],
  );

  const defaultYear =
    currentDept?.years.find((y) => y.number === initialYear) ??
    currentDept?.years[0];
  const [yearId, setYearId] = useState(defaultYear?.id ?? "");

  const currentYear = useMemo(
    () =>
      currentDept?.years.find((y) => y.id === yearId) ??
      currentDept?.years[0],
    [currentDept, yearId],
  );

  const defaultSem =
    currentYear?.semesters.find((s) => s.number === initialSem) ??
    currentYear?.semesters[0];
  const [semesterId, setSemesterId] = useState(defaultSem?.id ?? "");

  const currentSemester = useMemo(
    () =>
      currentYear?.semesters.find((s) => s.id === semesterId) ??
      currentYear?.semesters[0],
    [currentYear, semesterId],
  );

  const defaultStage =
    currentSemester?.stages.find((st) => st.sequence === initialStageSeq) ??
    currentSemester?.stages[0];
  const [stageId, setStageId] = useState(defaultStage?.id ?? "");

  const currentStage = useMemo(
    () =>
      currentSemester?.stages.find((st) => st.id === stageId) ??
      currentSemester?.stages[0],
    [currentSemester, stageId],
  );

  const availableSubjects = useMemo(() => {
    if (currentStage && currentStage.subjects.length > 0) {
      return currentStage.subjects;
    }
    return currentDept?.allSubjects ?? [];
  }, [currentStage, currentDept]);

  const [subjectId, setSubjectId] = useState(availableSubjects[0]?.id ?? "");
  const [resourceType, setResourceType] = useState<"PAPER" | "ASSIGNMENT" | "PYQ">("PAPER");
  const [title, setTitle] = useState("");
  const [academicYear, setAcademicYear] = useState("2024-25");

  const isTermStage = currentStage?.type === "TERM";

  function handleDeptChange(nextDeptId: string) {
    setDeptId(nextDeptId);
    const d = departments.find((x) => x.id === nextDeptId);
    const y = d?.years[0];
    const s = y?.semesters[0];
    const st = s?.stages[0];
    setYearId(y?.id ?? "");
    setSemesterId(s?.id ?? "");
    setStageId(st?.id ?? "");
    if (st?.type === "TERM" && resourceType === "PYQ") {
      setResourceType("PAPER");
    }
    const subjs = st?.subjects.length ? st.subjects : (d?.allSubjects ?? []);
    setSubjectId(subjs[0]?.id ?? "");
  }

  function handleYearChange(nextYearId: string) {
    setYearId(nextYearId);
    const y = currentDept?.years.find((x) => x.id === nextYearId);
    const s = y?.semesters[0];
    const st = s?.stages[0];
    setSemesterId(s?.id ?? "");
    setStageId(st?.id ?? "");
    if (st?.type === "TERM" && resourceType === "PYQ") {
      setResourceType("PAPER");
    }
    const subjs = st?.subjects.length
      ? st.subjects
      : (currentDept?.allSubjects ?? []);
    setSubjectId(subjs[0]?.id ?? "");
  }

  function handleSemesterChange(nextSemId: string) {
    setSemesterId(nextSemId);
    const s = currentYear?.semesters.find((x) => x.id === nextSemId);
    const st = s?.stages[0];
    setStageId(st?.id ?? "");
    if (st?.type === "TERM" && resourceType === "PYQ") {
      setResourceType("PAPER");
    }
    const subjs = st?.subjects.length
      ? st.subjects
      : (currentDept?.allSubjects ?? []);
    setSubjectId(subjs[0]?.id ?? "");
  }

  function handleStageChange(nextStageId: string) {
    setStageId(nextStageId);
    const st = currentSemester?.stages.find((x) => x.id === nextStageId);
    if (st?.type === "TERM" && resourceType === "PYQ") {
      setResourceType("PAPER");
    }
    const subjs = st?.subjects.length
      ? st.subjects
      : (currentDept?.allSubjects ?? []);
    if (subjs.length > 0 && !subjs.some((x) => x.id === subjectId)) {
      setSubjectId(subjs[0].id);
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (isTermStage && resourceType === "PYQ") {
      setError("PYQ is only permitted on Semester Exam stages.");
      return;
    }

    const formData = new FormData(e.currentTarget);
    formData.set("collegeId", collegeId);
    formData.set("collegeSlug", collegeSlug);
    formData.set("departmentId", currentDept?.id ?? "");
    formData.set("yearId", currentYear?.id ?? "");
    formData.set("semesterId", currentSemester?.id ?? "");
    formData.set("stageId", currentStage?.id ?? "");
    formData.set("subjectId", subjectId || availableSubjects[0]?.id || "");
    formData.set("type", resourceType);

    startTransition(async () => {
      const res = await uploadStageResourceAction(formData);
      if (res.error) {
        setError(res.error);
      } else {
        setSuccessMsg("Resource uploaded successfully.");
        setTitle("");
        if (currentDept && currentYear && currentSemester) {
          router.push(
            `/c/${collegeSlug}/library/${currentDept.code.toLowerCase()}/year/${currentYear.number}/sem/${currentSemester.number}`,
          );
        } else {
          router.refresh();
        }
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 space-y-6 max-w-3xl"
    >
      {error && (
        <div className="rounded-md border border-[#dc2626] bg-white p-3 text-[14px] text-[#dc2626]">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="rounded-md border border-[#e2e8f0] bg-[#f8fafc] p-3 text-[14px] text-[#0f172a]">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
            Department
          </label>
          <select
            value={currentDept?.id ?? ""}
            onChange={(e) => handleDeptChange(e.target.value)}
            required
            className="h-9 w-full rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} — {d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
            Year
          </label>
          <select
            value={currentYear?.id ?? ""}
            onChange={(e) => handleYearChange(e.target.value)}
            required
            className="h-9 w-full rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
          >
            {(currentDept?.years ?? []).map((y) => (
              <option key={y.id} value={y.id}>
                Year {y.number}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
            Semester
          </label>
          <select
            value={currentSemester?.id ?? ""}
            onChange={(e) => handleSemesterChange(e.target.value)}
            required
            className="h-9 w-full rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
          >
            {(currentYear?.semesters ?? []).map((s) => (
              <option key={s.id} value={s.id}>
                Semester {s.number}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
            Stage
          </label>
          <select
            value={currentStage?.id ?? ""}
            onChange={(e) => handleStageChange(e.target.value)}
            required
            className="h-9 w-full rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
          >
            {(currentSemester?.stages ?? []).map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
            Subject
          </label>
          <select
            value={subjectId || availableSubjects[0]?.id || ""}
            onChange={(e) => setSubjectId(e.target.value)}
            required
            className="h-9 w-full rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
          >
            {availableSubjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.code ? `${sub.code} — ` : ""}
                {sub.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
            Resource type
          </label>
          <select
            value={resourceType}
            onChange={(e) =>
              setResourceType(e.target.value as "PAPER" | "ASSIGNMENT" | "PYQ")
            }
            required
            className="h-9 w-full rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
          >
            <option value="PAPER">Paper</option>
            <option value="ASSIGNMENT">Assignment</option>
            {!isTermStage && <option value="PYQ">PYQ (Semester Exam)</option>}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
            Title
          </label>
          <input
            type="text"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="e.g. Data Structures Term 1 Question Paper"
            className="h-9 w-full rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
          />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
            Academic year
          </label>
          <input
            type="text"
            name="academicYear"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            placeholder="2024-25"
            className="h-9 w-full rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
          />
        </div>
      </div>

      <div>
        <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
          PDF file
        </label>
        <input
          type="file"
          name="file"
          accept=".pdf,application/pdf"
          required
          className="block w-full text-[14px] text-[#475569] file:mr-4 file:rounded-md file:border file:border-[#e2e8f0] file:bg-[#f8fafc] file:px-3 file:py-1.5 file:text-[14px] file:font-medium file:text-[#0f172a] hover:file:bg-white"
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#e2e8f0]">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Uploading..." : "Upload resource"}
        </Button>
      </div>
    </form>
  );
}
