import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CollegeNav } from "@/components/college/college-nav";
import { CollegeLogo } from "@/components/college/college-logo";

export default async function CollegeLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ collegeSlug: string }>;
}) {
  const { collegeSlug } = await params;
  const supabase = await createClient();
  const { data: college } = await supabase
    .from("colleges")
    .select("id, name, slug")
    .eq("slug", collegeSlug)
    .single();

  if (!college) notFound();

  return (
    <div className="hermes-light min-h-screen bg-white text-[#0f172a] font-sans pb-16 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-6">
          <Link
            href="/"
            className="text-[14px] text-[#475569] hover:text-[#1d4ed8] transition-colors"
            title="Switch college"
            aria-label="Switch college"
          >
            ←
          </Link>
          <Link
            href={`/c/${college.slug}/library`}
            className="flex items-center gap-2.5 min-w-0 font-heading text-[14px] font-semibold text-[#0f172a] hover:text-[#1d4ed8] transition-colors"
          >
            <CollegeLogo name={college.name} slug={college.slug} size="sm" />
            <span className="truncate">{college.name}</span>
          </Link>
          <CollegeNav collegeSlug={college.slug} />
        </div>
      </header>
      {children}
    </div>
  );
}
