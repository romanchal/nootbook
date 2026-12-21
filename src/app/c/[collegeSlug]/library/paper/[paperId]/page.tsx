import Link from "next/link";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCollegeBySlug } from "@/features/college/queries";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PrintPaperButton } from "@/components/college/print-paper-button";

export const dynamic = "force-dynamic";

export default async function CollegePaperViewerPage({
  params,
}: {
  params: Promise<{ collegeSlug: string; paperId: string }>;
}) {
  const { collegeSlug, paperId } = await params;
  const college = await getCollegeBySlug(collegeSlug);
  if (!college) notFound();

  const supabase = await createClient();
  const { data: resource } = await supabase
    .from("resources")
    .select(`
      id, title, type, file_url, fileKey, fileName, academicYear, examType, createdAt,
      subjects (id, name, code),
      departments (id, name, code),
      stages (id, sequence, type, label)
    `)
    .eq("id", paperId)
    .eq("collegeId", college.id)
    .single();

  if (!resource) notFound();

  const subject = resource.subjects as unknown as { name: string; code: string | null } | null;
  const dept = resource.departments as unknown as { name: string; code: string } | null;
  const stage = resource.stages as unknown as { label: string } | null;

  const pdfHref =
    resource.file_url ||
    (resource.fileKey?.startsWith("/") ? resource.fileKey : `/papers/${resource.fileName}`);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#475569]"
          >
            <Link href={`/c/${college.slug}/library`} className="hover:text-[#1d4ed8]">
              Library
            </Link>
            {dept && (
              <>
                <span>/</span>
                <Link
                  href={`/c/${college.slug}/library/${dept.code.toLowerCase()}`}
                  className="hover:text-[#1d4ed8]"
                >
                  {dept.code}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-[#0f172a]">Paper</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{resource.type}</Badge>
            {stage?.label && <Badge variant="outline">{stage.label}</Badge>}
          </div>

          <h1 className="font-heading text-[32px] font-bold leading-tight text-[#0f172a]">
            {resource.title}
          </h1>
          <p className="text-[14px] text-[#475569]">
            {subject ? `${subject.name}${subject.code ? ` (${subject.code})` : ""}` : "Academic Paper"}
            {resource.academicYear ? ` · ${resource.academicYear}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <PrintPaperButton />
          <a href={pdfHref} target="_blank" rel="noopener noreferrer" download>
            <Button>
              <Download className="h-4 w-4" strokeWidth={1.75} />
              <span>Download PDF</span>
            </Button>
          </a>
        </div>
      </div>

      <div className="rounded-[12px] border border-[#e2e8f0] bg-white overflow-hidden">
        <iframe
          src={pdfHref}
          title={resource.title}
          className="h-[75vh] w-full bg-[#f8fafc]"
        />
      </div>
    </main>
  );
}
