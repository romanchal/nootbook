import { notFound } from "next/navigation";
import { requireCollegeAdminGuard } from "@/features/auth/guards";
import { getAuditLogs } from "@/features/admin/audit";
import { getAdminReports } from "@/features/admin/reports";
import { getUsersWithRoles } from "@/features/admin/users";
import { getCollegeDepartments } from "@/features/library/queries";
import { getCollegeDisputes } from "@/features/disputes/service";
import { CollegeAdminTabs, type AdminPaperRow } from "@/features/admin/college-admin-tabs";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function CollegeAdminPage() {
  const user = await requireCollegeAdminGuard();

  if (!user.collegeId) {
    notFound();
  }

  const [logs, reports, users, departments, disputes, resources] = await Promise.all([
    getAuditLogs({ collegeId: user.collegeId, limit: 50 }),
    getAdminReports(user.collegeId),
    getUsersWithRoles(user.collegeId),
    getCollegeDepartments(user.collegeId, { includeAll: true }),
    getCollegeDisputes(user.collegeId),
    db.resource.findMany({
      where: { collegeId: user.collegeId },
      orderBy: { createdAt: "desc" },
      include: {
        subject: { select: { name: true, code: true } },
        department: { select: { code: true, name: true } },
        class: { select: { year: true, semester: true } },
        stage: {
          select: {
            label: true,
            sequence: true,
            semester: {
              select: {
                number: true,
                year: { select: { number: true } },
              },
            },
          },
        },
        uploader: { select: { name: true, email: true } },
      },
    }),
  ]);

  const papers: AdminPaperRow[] = resources.map((r) => ({
    id: r.id,
    title: r.title,
    subjectName: r.subject.name,
    subjectCode: r.subject.code,
    deptCode: r.department.code,
    yearNumber: r.stage?.semester.year.number ?? r.class.year,
    semNumber: r.stage?.semester.number ?? r.class.semester,
    stageLabel: r.stage?.label ?? r.examType ?? "General",
    type: r.type,
    uploadedBy: r.uploader.name || r.uploader.email || "Student",
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <CollegeAdminTabs
      user={{
        id: user.id,
        name: user.name || "College Admin",
        email: user.email,
        collegeName: user.college?.name,
        collegeCity: user.college?.city,
        collegeSlug: user.college?.slug,
        roles: user.roles,
      }}
      logs={logs}
      reports={reports}
      users={users}
      departments={departments}
      disputes={disputes}
      papers={papers}
    />
  );
}
