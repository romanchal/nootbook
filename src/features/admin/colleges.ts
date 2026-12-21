import { db } from "@/lib/db";

export interface CreateCollegeTenantInput {
  name: string;
  slug: string;
  emailDomain?: string;
  city?: string;
  totalYears?: number;
  adminId: string;
}

export interface UpdateCollegeTenantInput {
  collegeId: string;
  name: string;
  slug: string;
  city: string;
  totalYears: number;
  adminId: string;
}

export interface ToggleCollegeStatusInput {
  collegeId: string;
  active: boolean;
  adminId: string;
}

const DEFAULT_STAGES: Array<{ sequence: number; type: "TERM" | "SEMESTER_EXAM"; label: string }> = [
  { sequence: 1, type: "TERM", label: "Term 1" },
  { sequence: 2, type: "TERM", label: "Term 2" },
  { sequence: 3, type: "SEMESTER_EXAM", label: "Semester Exam" },
];

/**
 * Returns list of colleges with aggregate counts for Super Admin dashboard.
 */
export async function getCollegesList() {
  return db.college.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: {
          departments: true,
          users: true,
          resources: true,
          tasks: true,
        },
      },
    },
  });
}

/**
 * Creates a new college tenant and default departments (Super Admin only).
 * Writes an immutable record to AuditLog.
 */
export async function createCollegeTenant(input: CreateCollegeTenantInput) {
  const { name, slug, emailDomain, city = "Nagpur", adminId } = input;

  const normalizedSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
  const normalizedDomain = emailDomain?.trim().toLowerCase() || null;

  return db.$transaction(async (tx) => {
    // 1. Verify slug uniqueness
    const existingSlug = await tx.college.findUnique({
      where: { slug: normalizedSlug },
    });
    if (existingSlug) {
      throw new Error(`College with slug "${normalizedSlug}" already exists.`);
    }

    // 2. Create College
    const college = await tx.college.create({
      data: {
        name: name.trim(),
        slug: normalizedSlug,
        emailDomain: normalizedDomain,
        city: city.trim(),
        totalYears: Math.min(8, Math.max(4, input.totalYears ?? 4)),
        active: true,
      },
    });

    // 3. Seed basic engineering departments + Years/Semesters/Stages for the new campus
    const standardDepts = [
      { name: "Computer Engineering", code: "COMP" },
      { name: "Information Technology", code: "IT" },
      { name: "Mechanical Engineering", code: "MECH" },
      { name: "Civil Engineering", code: "CIVIL" },
      { name: "Electrical Engineering", code: "EE" },
      { name: "Electronics & Telecom", code: "ETC" },
    ];

    await tx.department.createMany({
      data: standardDepts.map((d) => ({
        collegeId: college.id,
        name: d.name,
        code: d.code,
        active: true,
      })),
    });

    // Seed Year -> Semester -> Stage hierarchy when running against full Prisma client
    if (
      typeof tx.department.findMany === "function" &&
      typeof tx.year?.create === "function"
    ) {
      const createdDepts = await tx.department.findMany({
        where: { collegeId: college.id },
        select: { id: true },
      });
      const targetYears = college.totalYears ?? 4;

      for (const dept of createdDepts) {
        for (let yr = 1; yr <= targetYears; yr++) {
          const yearRow = await tx.year.create({
            data: {
              collegeId: college.id,
              departmentId: dept.id,
              number: yr,
            },
          });
          for (const semNum of [1, 2]) {
            const semRow = await tx.semester.create({
              data: {
                collegeId: college.id,
                yearId: yearRow.id,
                number: semNum,
              },
            });
            await tx.stage.createMany({
              data: DEFAULT_STAGES.map((st) => ({
                collegeId: college.id,
                semesterId: semRow.id,
                sequence: st.sequence,
                type: st.type,
                label: st.label,
              })),
            });
          }
        }
      }
    }

    // 4. Log action in AuditLog
    await tx.auditLog.create({
      data: {
        collegeId: college.id,
        actorId: adminId,
        action: "COLLEGE_CREATE",
        entity: "College",
        entityId: college.id,
        metadata: {
          name: college.name,
          slug: college.slug,
          emailDomain: college.emailDomain,
          city: college.city,
        },
      },
    });

    return college;
  });
}

/**
 * Updates college details and adjusts Year/Semester/Stage hierarchy (Super Admin only).
 * - Increasing totalYears creates missing Year + Semester + Stage rows (or un-archives existing ones).
 * - Decreasing totalYears soft-deletes extra years by setting `archivedAt`.
 */
export async function updateCollegeTenant(input: UpdateCollegeTenantInput) {
  const { collegeId, name, slug, city, totalYears, adminId } = input;
  const clampedYears = Math.min(8, Math.max(4, Math.round(totalYears)));
  const normalizedSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");

  return db.$transaction(async (tx) => {
    const duplicate = await tx.college.findFirst({
      where: {
        slug: normalizedSlug,
        NOT: { id: collegeId },
      },
    });
    if (duplicate) {
      throw new Error(`Slug "${normalizedSlug}" is already assigned to another college.`);
    }

    const college = await tx.college.update({
      where: { id: collegeId },
      data: {
        name: name.trim(),
        slug: normalizedSlug,
        city: city.trim(),
        totalYears: clampedYears,
      },
    });

    const departments = await tx.department.findMany({
      where: { collegeId },
      select: { id: true },
    });

    // Soft-delete years above clampedYears
    await tx.year.updateMany({
      where: {
        collegeId,
        number: { gt: clampedYears },
        archivedAt: null,
      },
      data: { archivedAt: new Date() },
    });

    // Restore / create years 1..clampedYears and missing semesters/stages
    for (const dept of departments) {
      for (let yr = 1; yr <= clampedYears; yr++) {
        const yearRow = await tx.year.upsert({
          where: {
            departmentId_number: {
              departmentId: dept.id,
              number: yr,
            },
          },
          create: {
            collegeId,
            departmentId: dept.id,
            number: yr,
          },
          update: {
            archivedAt: null,
          },
        });

        for (const semNum of [1, 2]) {
          const semRow = await tx.semester.upsert({
            where: {
              yearId_number: {
                yearId: yearRow.id,
                number: semNum,
              },
            },
            create: {
              collegeId,
              yearId: yearRow.id,
              number: semNum,
            },
            update: {},
          });

          for (const st of DEFAULT_STAGES) {
            await tx.stage.upsert({
              where: {
                semesterId_sequence: {
                  semesterId: semRow.id,
                  sequence: st.sequence,
                },
              },
              create: {
                collegeId,
                semesterId: semRow.id,
                sequence: st.sequence,
                type: st.type,
                label: st.label,
              },
              update: {},
            });
          }
        }
      }
    }

    await tx.auditLog.create({
      data: {
        collegeId,
        actorId: adminId,
        action: "COLLEGE_UPDATE",
        entity: "College",
        entityId: collegeId,
        metadata: {
          name: college.name,
          slug: college.slug,
          city: college.city,
          totalYears: college.totalYears,
        },
      },
    });

    return college;
  });
}

/**
 * Toggles a college's active state (Super Admin only).
 * Writes an immutable record to AuditLog.
 */
export async function toggleCollegeStatus(input: ToggleCollegeStatusInput) {
  const { collegeId, active, adminId } = input;

  return db.$transaction(async (tx) => {
    const college = await tx.college.update({
      where: { id: collegeId },
      data: { active },
    });

    await tx.auditLog.create({
      data: {
        collegeId: college.id,
        actorId: adminId,
        action: "COLLEGE_STATUS_UPDATE",
        entity: "College",
        entityId: college.id,
        metadata: {
          active,
          collegeName: college.name,
        },
      },
    });

    return college;
  });
}
