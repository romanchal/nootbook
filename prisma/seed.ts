import "dotenv/config";
import { resolve4 } from "node:dns/promises";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  ResourceStatus,
  ResourceType,
  StageType,
} from "../src/generated/prisma/client";

async function getConnectionInfo(): Promise<{ connectionString: string; servername?: string }> {
  const raw = process.env.DATABASE_URL;
  if (!raw) throw new Error("DATABASE_URL is not set");
  const url = new URL(raw);
  const origHost = url.hostname;
  if (
    !/^\d+(\.\d+){3}$/.test(url.hostname) &&
    url.hostname.endsWith(".pooler.supabase.com")
  ) {
    try {
      const ips = await Promise.race([
        resolve4(url.hostname),
        new Promise<string[]>((res) => setTimeout(() => res([]), 3000)),
      ]);
      if (ips.length > 0) {
        url.hostname = ips[0];
      }
    } catch {
      // Fallback if DNS query times out or fails
    }
  }
  url.searchParams.delete("sslmode");
  return { connectionString: url.toString(), servername: origHost };
}

const DEPARTMENTS = [
  { name: "Artificial Intelligence", code: "AI", active: true },
  { name: "Computer Science and Engineering", code: "CSE", active: true },
  { name: "Information Technology", code: "IT", active: true },
  { name: "Electrical Engineering", code: "EE", active: true },
  { name: "Electronics and Communication", code: "ECE", active: true },
  { name: "Mechanical Engineering", code: "MECH", active: true },
];

const STAGES: Array<{ sequence: number; type: StageType; label: string }> = [
  { sequence: 1, type: StageType.TERM, label: "Term 1" },
  { sequence: 2, type: StageType.TERM, label: "Term 2" },
  { sequence: 3, type: StageType.SEMESTER_EXAM, label: "Semester Exam" },
];

const SUBJECT_TEMPLATES: Record<string, string[]> = {
  AI: [
    "Data Structures & Algorithms",
    "Discrete Mathematics",
    "Foundations of Artificial Intelligence",
    "Python & Scientific Computing",
    "Probability & Linear Algebra",
    "Digital Logic & Computer Systems",
  ],
  CSE: [
    "Data Structures & Algorithms",
    "Database Management Systems",
    "Operating Systems",
    "Computer Networks",
    "Software Engineering",
    "Theory of Computation",
  ],
  IT: [
    "Web Technologies",
    "Data Structures",
    "Information Security",
    "Cloud Computing",
    "Database Systems",
    "Software Architecture",
  ],
  EE: [
    "Electrical Circuits",
    "Electrical Machines",
    "Power Systems",
    "Control Systems",
    "Power Electronics",
    "Measurements & Instrumentation",
  ],
  ECE: [
    "Analog Electronics",
    "Digital Signal Processing",
    "Signals & Systems",
    "Microprocessors & Embedded Systems",
    "Communication Engineering",
    "VLSI Design",
  ],
  MECH: [
    "Engineering Thermodynamics",
    "Fluid Mechanics",
    "Strength of Materials",
    "Theory of Machines",
    "Manufacturing Processes",
    "Heat Transfer",
  ],
};

async function main() {
  console.log("Resolving database connection...");
  const { connectionString, servername } = await getConnectionInfo();
  const pool = new pg.Pool({
    connectionString,
    ssl: { rejectUnauthorized: false, servername },
    connectionTimeoutMillis: 15000,
  });
  await pool.query("SELECT 1");
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });
  console.log("Connected to Postgres, starting seed...");

  try {
    // 1. College (PBCOE, slug pbcoe)
    const college = await prisma.college.upsert({
      where: { slug: "pbcoe" },
      create: {
        name: "Priyadarshini Bhagwati College of Engineering, Nagpur",
        slug: "pbcoe",
        city: "Nagpur",
        totalYears: 4,
        active: true,
      },
      update: {
        totalYears: 4,
        active: true,
      },
    });

    // 2. Seed admin user + user_colleges membership
    const adminUser = await prisma.user.upsert({
      where: { id: "pilot-seed-admin" },
      create: {
        id: "pilot-seed-admin",
        name: "PBCOE Academic Moderator",
        email: "classadmin@pilot.edu",
        collegeId: college.id,
        status: "ACTIVE",
      },
      update: {},
    });

    await prisma.userCollege.upsert({
      where: {
        userId_collegeId: { userId: adminUser.id, collegeId: college.id },
      },
      create: { userId: adminUser.id, collegeId: college.id, role: "admin" },
      update: {},
    });

    await prisma.role.upsert({
      where: { id: "pilot-seed-role-admin" },
      create: {
        id: "pilot-seed-role-admin",
        userId: adminUser.id,
        name: "CLASS_ADMIN",
        collegeId: college.id,
      },
      update: {},
    });

    // 3. Ensure exactly the 6 departments are active
    const coreCodes = DEPARTMENTS.map((d) => d.code);
    await prisma.department.updateMany({
      where: { collegeId: college.id, code: { notIn: coreCodes } },
      data: { active: false },
    });

    for (const d of DEPARTMENTS) {
      await prisma.department.upsert({
        where: { collegeId_code: { collegeId: college.id, code: d.code } },
        create: { collegeId: college.id, name: d.name, code: d.code, active: true },
        update: { name: d.name, active: true },
      });
    }

    console.log("Step 1-3: College, admin & departments...");
    const depts = await prisma.department.findMany({
      where: { collegeId: college.id, code: { in: coreCodes } },
    });

    // 4. Bulk create Years (1..4) and Classes (Year 1-4, Sem 1-8)
    const yearCreates = [];
    const classCreates = [];
    for (const dept of depts) {
      for (let yr = 1; yr <= 4; yr++) {
        yearCreates.push({
          collegeId: college.id,
          departmentId: dept.id,
          number: yr,
        });
        for (const semInYear of [1, 2]) {
          const globalSem = (yr - 1) * 2 + semInYear;
          classCreates.push({
            collegeId: college.id,
            departmentId: dept.id,
            year: yr,
            semester: globalSem,
            division: "A",
            name: `Year ${yr} · Sem ${semInYear} · A`,
          });
        }
      }
    }
    await prisma.year.createMany({ data: yearCreates, skipDuplicates: true });
    await prisma.year.updateMany({
      where: { collegeId: college.id, number: { lte: 4 } },
      data: { archivedAt: null },
    });
    await prisma.class.createMany({ data: classCreates, skipDuplicates: true });

    const years = await prisma.year.findMany({
      where: { collegeId: college.id, archivedAt: null },
    });
    const classes = await prisma.class.findMany({
      where: { collegeId: college.id },
    });

    // 5. Bulk create Semesters (1, 2 per year)
    const semCreates = [];
    for (const y of years) {
      for (const semNum of [1, 2]) {
        semCreates.push({
          collegeId: college.id,
          yearId: y.id,
          number: semNum,
        });
      }
    }
    await prisma.semester.createMany({ data: semCreates, skipDuplicates: true });

    console.log("Step 4-6: Years, semesters & stages...");
    const semesters = await prisma.semester.findMany({
      where: { collegeId: college.id },
      include: { year: true },
    });

    // 6. Bulk create Stages (Term 1, Term 2, Semester Exam)
    const stageCreates = [];
    for (const s of semesters) {
      for (const st of STAGES) {
        stageCreates.push({
          collegeId: college.id,
          semesterId: s.id,
          sequence: st.sequence,
          type: st.type,
          label: st.label,
        });
      }
    }
    await prisma.stage.createMany({ data: stageCreates, skipDuplicates: true });

    // 7. Bulk create 6 Subjects per semester
    const deptById = new Map(depts.map((d) => [d.id, d]));
    const classByKey = new Map(
      classes.map((c) => [`${c.departmentId}:${c.year}:${c.semester}`, c]),
    );

    const subjectCreates = [];
    for (const s of semesters) {
      const dept = deptById.get(s.year.departmentId);
      if (!dept) continue;
      const globalSem = (s.year.number - 1) * 2 + s.number;
      const cls = classByKey.get(`${dept.id}:${s.year.number}:${globalSem}`);
      if (!cls) continue;

      const template = SUBJECT_TEMPLATES[dept.code] ?? SUBJECT_TEMPLATES.CSE;
      for (let i = 0; i < 6; i++) {
        subjectCreates.push({
          collegeId: college.id,
          departmentId: dept.id,
          classId: cls.id,
          name: `${template[i]} (${s.number === 1 ? "I" : "II"})`,
          code: `${dept.code}${s.year.number}${s.number}${i + 1}`,
        });
      }
    }
    await prisma.subject.createMany({ data: subjectCreates, skipDuplicates: true });

    // 8. Bulk create SubjectOfferings (6 subjects per stage)
    console.log("Step 7-8: Subjects & offerings...");
    const subjects = await prisma.subject.findMany({
      where: { collegeId: college.id },
      include: { class: true },
    });
    const subjectsBySemKey = new Map<string, typeof subjects>();
    for (const sub of subjects) {
      const key = `${sub.departmentId}:${sub.class.year}:${sub.class.semester}`;
      const list = subjectsBySemKey.get(key) ?? [];
      list.push(sub);
      subjectsBySemKey.set(key, list);
    }

    const stages = await prisma.stage.findMany({
      where: { collegeId: college.id },
      include: { semester: { include: { year: true } } },
    });

    const offeringCreates = [];
    for (const st of stages) {
      const globalSem = (st.semester.year.number - 1) * 2 + st.semester.number;
      const key = `${st.semester.year.departmentId}:${st.semester.year.number}:${globalSem}`;
      const semSubs = (subjectsBySemKey.get(key) ?? []).slice(0, 6);
      for (const sub of semSubs) {
        offeringCreates.push({
          collegeId: college.id,
          stageId: st.id,
          subjectId: sub.id,
        });
      }
    }
    await prisma.subjectOffering.createMany({
      data: offeringCreates,
      skipDuplicates: true,
    });

    // 9. Bulk create sample resources (Year 1 & Year 2; PYQ strictly only on SEMESTER_EXAM)
    console.log("Step 9: Resources & campus modules...");
    const subjectById = new Map(subjects.map((s) => [s.id, s]));
    const stageById = new Map(stages.map((s) => [s.id, s]));
    const offerings = await prisma.subjectOffering.findMany({
      where: { collegeId: college.id },
      select: { id: true, stageId: true, subjectId: true },
    });

    const resourceCreates = [];
    for (const off of offerings) {
      const subject = subjectById.get(off.subjectId);
      const stage = stageById.get(off.stageId);
      if (!subject || !stage) continue;
      const dept = deptById.get(subject.departmentId);
      if (!dept) continue;
      const yrNum = stage.semester.year.number;
      const semNum = stage.semester.number;
      if (yrNum > 2) continue;

      const baseSlug = `${dept.code.toLowerCase()}-y${yrNum}s${semNum}-st${stage.sequence}-${subject.code ?? off.subjectId}`;

      resourceCreates.push({
        id: `res-${baseSlug}-paper`,
        collegeId: college.id,
        departmentId: dept.id,
        classId: subject.classId,
        subjectId: off.subjectId,
        stageId: off.stageId,
        offeringId: off.id,
        type: ResourceType.PAPER,
        title: `${subject.name} — ${stage.label} Paper`,
        fileKey: "papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf",
        fileUrl: "/papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf",
        fileName: "PBCOE-Semester-3-Consolidated-Exam-Papers.pdf",
        mimeType: "application/pdf",
        fileSize: 450000,
        academicYear: "2024-25",
        examType: stage.label,
        status: ResourceStatus.APPROVED,
        verifiedBadge: true,
        uploaderId: adminUser.id,
        approvedById: adminUser.id,
        approvedAt: new Date(),
      });

      resourceCreates.push({
        id: `res-${baseSlug}-assign`,
        collegeId: college.id,
        departmentId: dept.id,
        classId: subject.classId,
        subjectId: off.subjectId,
        stageId: off.stageId,
        offeringId: off.id,
        type: ResourceType.ASSIGNMENT,
        title: `${subject.name} — ${stage.label} Assignment`,
        fileKey: "papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf",
        fileUrl: "/papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf",
        fileName: "PBCOE-Semester-3-Consolidated-Exam-Papers.pdf",
        mimeType: "application/pdf",
        fileSize: 320000,
        academicYear: "2024-25",
        examType: stage.label,
        status: ResourceStatus.APPROVED,
        verifiedBadge: true,
        uploaderId: adminUser.id,
        approvedById: adminUser.id,
        approvedAt: new Date(),
      });

      if (stage.type === StageType.SEMESTER_EXAM) {
        resourceCreates.push({
          id: `res-${baseSlug}-pyq`,
          collegeId: college.id,
          departmentId: dept.id,
          classId: subject.classId,
          subjectId: off.subjectId,
          stageId: off.stageId,
          offeringId: off.id,
          type: ResourceType.PYQ,
          title: `${subject.name} — End-Semester PYQ`,
          fileKey: "papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf",
          fileUrl: "/papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf",
          fileName: "PBCOE-Semester-3-Consolidated-Exam-Papers.pdf",
          mimeType: "application/pdf",
          fileSize: 510000,
          academicYear: "2023-24",
          examType: stage.label,
          status: ResourceStatus.APPROVED,
          verifiedBadge: true,
          uploaderId: adminUser.id,
          approvedById: adminUser.id,
          approvedAt: new Date(),
        });
      }
    }
    await prisma.resource.createMany({
      data: resourceCreates,
      skipDuplicates: true,
    });

    // 10. Campus courses, updates, and chat welcome
    await prisma.campusCourse.createMany({
      data: [
        {
          id: "course-pbcoe-ai-301",
          collegeId: college.id,
          title: "Foundations of Artificial Intelligence",
          code: "AI213",
          instructor: "Prof. S. Deshmukh",
          semester: 1,
          departmentCode: "AI",
          summary:
            "Search algorithms, heuristic optimization, logic representation, and probabilistic reasoning.",
        },
        {
          id: "course-pbcoe-cse-301",
          collegeId: college.id,
          title: "Data Structures & Algorithms",
          code: "CSE211",
          instructor: "Prof. R. Kulkarni",
          semester: 1,
          departmentCode: "CSE",
          summary:
            "Linear data structures, trees, balanced search trees, hashing, and graph traversal algorithms.",
        },
      ],
      skipDuplicates: true,
    });

    await prisma.campusUpdate.createMany({
      data: [
        {
          id: "update-pbcoe-term1",
          collegeId: college.id,
          title: "Term 1 Examination Timetable Published",
          category: "EXAM",
          body: "All autonomous engineering departments have published Term 1 question paper archives and seating schedules.",
          authorName: "Controller of Examinations, PBCOE",
        },
      ],
      skipDuplicates: true,
    });

    await prisma.campusMessage.createMany({
      data: [
        {
          id: "msg-pbcoe-welcome",
          collegeId: college.id,
          userId: adminUser.id,
          authorName: "PBCOE Academic Moderator",
          channel: "general",
          body: "Welcome to the PBCOE official campus discussion channel. Use the Library tab to access Term 1, Term 2, and Semester Exam PYQ papers.",
        },
      ],
      skipDuplicates: true,
    });

    console.log(
      `Seeded PBCOE cleanly: ${depts.length} depts, ${years.length} years, ${semesters.length} semesters, ${stages.length} stages, ${offeringCreates.length} subject offerings, ${resourceCreates.length} sample resources.`,
    );
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch(async (error) => {
  console.error(error);
  process.exit(1);
});
