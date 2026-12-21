import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCollegeBySlug } from "@/features/college/queries";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function CollegeUpdatesPage({
  params,
}: {
  params: Promise<{ collegeSlug: string }>;
}) {
  const { collegeSlug } = await params;
  const college = await getCollegeBySlug(collegeSlug);
  if (!college) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from("campus_updates")
    .select("id, title, category, body, author_name, published_at")
    .eq("college_id", college.id)
    .order("published_at", { ascending: false });

  const updates = data ?? [];

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="font-heading text-[32px] font-bold leading-tight text-[#0f172a]">
          Campus updates
        </h1>
        <p className="text-[14px] text-[#475569]">
          Official circulars, examination timetables, and academic notices for {college.name}.
        </p>
      </div>

      {updates.length === 0 ? (
        <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 text-[14px] text-[#475569]">
          No official notices posted yet.
        </div>
      ) : (
        <div className="space-y-4 max-w-3xl">
          {updates.map((u: Record<string, unknown>) => (
            <article
              key={String(u.id)}
              className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary">{String(u.category)}</Badge>
                <span className="text-[12px] font-medium text-[#475569]">
                  {new Date(String(u.published_at)).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <h2 className="font-heading text-[16px] font-semibold text-[#0f172a]">
                {String(u.title)}
              </h2>
              <p className="text-[14px] leading-[1.5] text-[#475569]">
                {String(u.body)}
              </p>
              <p className="text-[12px] font-medium text-[#475569]">
                Posted by {String(u.author_name)}
              </p>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
