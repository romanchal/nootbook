import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(100),
  emailOrRoll: z
    .string()
    .trim()
    .min(3, "College email or student roll number is required.")
    .max(120),
  department: z.string().trim().min(1).max(32),
  topic: z.string().trim().min(1).max(100),
  message: z
    .string()
    .trim()
    .min(10, "Please provide at least 10 characters describing your inquiry.")
    .max(2000),
});

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid inquiry details." },
      { status: 400 },
    );
  }

  const { fullName, emailOrRoll, department, topic, message } = parsed.data;
  const referenceId = `INQ-${Date.now().toString(36).toUpperCase()}`;

  try {
    const college = await db.college.findFirst({
      where: { active: true },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });

    if (college) {
      try {
        await db.campusUpdate.create({
          data: {
            collegeId: college.id,
            title: `${topic} (${department}) — ${referenceId}`,
            category: "HELPDESK",
            body: `From ${fullName} (${emailOrRoll}): ${message}`,
            authorName: fullName,
          },
        });
      } catch {
        // Fallback when campus_updates table is not yet migrated: notify college admins.
        const collegeAdminRole = await db.role.findFirst({
          where: { collegeId: college.id, name: "COLLEGE_ADMIN" },
          select: { userId: true },
        });
        if (collegeAdminRole) {
          await db.notification.create({
            data: {
              userId: collegeAdminRole.userId,
              collegeId: college.id,
              type: "HELPDESK_INQUIRY",
              title: `${topic} (${department}) — ${referenceId}`,
              body: `From ${fullName} (${emailOrRoll}): ${message}`,
            },
          });
        }
      }
    }

    return NextResponse.json(
      {
        ok: true,
        referenceId,
        receivedAt: new Date().toISOString(),
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to record your inquiry right now. Please try again." },
      { status: 500 },
    );
  }
}
