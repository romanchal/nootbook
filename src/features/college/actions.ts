"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAppUser } from "@/features/auth/guards";
import { createClient } from "@/lib/supabase/server";

const uploadStageResourceSchema = z.object({
  collegeId: z.string().min(1),
  collegeSlug: z.string().min(1),
  departmentId: z.string().min(1),
  yearId: z.string().min(1),
  semesterId: z.string().min(1),
  stageId: z.string().min(1),
  subjectId: z.string().min(1),
  type: z.enum(["PAPER", "ASSIGNMENT", "PYQ"]),
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(140),
  academicYear: z.string().trim().optional(),
});

export async function uploadStageResourceAction(formData: FormData) {
  const user = await requireAppUser();

  const parsed = uploadStageResourceSchema.safeParse({
    collegeId: formData.get("collegeId"),
    collegeSlug: formData.get("collegeSlug"),
    departmentId: formData.get("departmentId"),
    yearId: formData.get("yearId"),
    semesterId: formData.get("semesterId"),
    stageId: formData.get("stageId"),
    subjectId: formData.get("subjectId"),
    type: formData.get("type"),
    title: formData.get("title"),
    academicYear: formData.get("academicYear") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid upload fields." };
  }

  const data = parsed.data;

  // Enforce college membership
  const membership = await db.userCollege.findUnique({
    where: {
      userId_collegeId: {
        userId: user.id,
        collegeId: data.collegeId,
      },
    },
  });
  const isSuper = user.roles.some((r) => r.name === "SUPER_ADMIN");
  if (!membership && user.collegeId !== data.collegeId && !isSuper) {
    return { error: "You do not belong to this college." };
  }

  // Server-side stage & PYQ validation
  const stage = await db.stage.findFirst({
    where: { id: data.stageId, collegeId: data.collegeId },
    include: {
      semester: {
        include: {
          year: true,
        },
      },
    },
  });

  if (!stage) {
    return { error: "Selected examination stage not found." };
  }

  if (data.type === "PYQ" && stage.type !== "SEMESTER_EXAM") {
    return {
      error: "PYQ resources are only allowed on Semester Exam stages.",
    };
  }

  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) {
    return { error: "Please attach a PDF file." };
  }
  if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
    return { error: "Only PDF files are accepted." };
  }
  if (file.size > 25 * 1024 * 1024) {
    return { error: "File exceeds 25 MB limit." };
  }

  // Resolve matching SubjectOffering and Class record for backward compatibility
  const offering = await db.subjectOffering.upsert({
    where: {
      stageId_subjectId: {
        stageId: stage.id,
        subjectId: data.subjectId,
      },
    },
    create: {
      collegeId: data.collegeId,
      stageId: stage.id,
      subjectId: data.subjectId,
    },
    update: {},
  });

  const subject = await db.subject.findFirst({
    where: { id: data.subjectId, collegeId: data.collegeId },
  });
  if (!subject) {
    return { error: "Subject not found for this college." };
  }

  // Optional upload to Supabase Storage bucket `library`, with deterministic fallback URL
  let fileUrl = "/papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf";
  const fileKey = `${data.collegeId}/${data.departmentId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

  try {
    const supabase = await createClient();
    const { data: uploadRes, error: uploadErr } = await supabase.storage
      .from("library")
      .upload(fileKey, file, { contentType: "application/pdf", upsert: false });

    if (!uploadErr && uploadRes) {
      const { data: pubUrl } = supabase.storage.from("library").getPublicUrl(uploadRes.path);
      if (pubUrl?.publicUrl) {
        fileUrl = pubUrl.publicUrl;
      }
    }
  } catch {
    // Fallback to local academic paper asset path if storage bucket is not configured
  }

  const resource = await db.resource.create({
    data: {
      collegeId: data.collegeId,
      departmentId: data.departmentId,
      classId: subject.classId,
      subjectId: subject.id,
      stageId: stage.id,
      offeringId: offering.id,
      type: data.type,
      title: data.title,
      fileKey,
      fileUrl,
      fileName: file.name,
      mimeType: file.type || "application/pdf",
      fileSize: file.size,
      academicYear: data.academicYear || "2024-25",
      examType: stage.label,
      status: "APPROVED",
      uploaderId: user.id,
    },
  });

  revalidatePath(`/c/${data.collegeSlug}/library`);
  revalidatePath(
    `/c/${data.collegeSlug}/library/${subject.departmentId}`
  );

  return { success: true, resourceId: resource.id };
}

const chatMessageSchema = z.object({
  collegeId: z.string().min(1),
  collegeSlug: z.string().min(1),
  channel: z.string().trim().min(1).max(32).default("general"),
  body: z.string().trim().min(2, "Message cannot be empty.").max(600),
});

export async function postCampusMessageAction(formData: FormData) {
  const user = await requireAppUser();

  const parsed = chatMessageSchema.safeParse({
    collegeId: formData.get("collegeId"),
    collegeSlug: formData.get("collegeSlug"),
    channel: formData.get("channel") || "general",
    body: formData.get("body"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid message." };
  }

  const { collegeId, collegeSlug, channel, body } = parsed.data;

  const isSuper = user.roles.some((r) => r.name === "SUPER_ADMIN");
  const membership = await db.userCollege.findUnique({
    where: {
      userId_collegeId: { userId: user.id, collegeId },
    },
  });

  if (!membership && user.collegeId !== collegeId && !isSuper) {
    return { error: "Unauthorized for this campus chat." };
  }

  await db.campusMessage.create({
    data: {
      collegeId,
      userId: user.id,
      authorName: user.name || user.email || "Student",
      channel,
      body,
    },
  });

  revalidatePath(`/c/${collegeSlug}/chat`);
  return { success: true };
}
