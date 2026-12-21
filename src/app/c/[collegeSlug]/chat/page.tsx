import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCollegeBySlug } from "@/features/college/queries";
import {
  CampusChatClient,
  type ChatMessageItem,
} from "@/components/college/campus-chat-client";

export const dynamic = "force-dynamic";

export default async function CollegeChatPage({
  params,
}: {
  params: Promise<{ collegeSlug: string }>;
}) {
  const { collegeSlug } = await params;
  const college = await getCollegeBySlug(collegeSlug);
  if (!college) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from("campus_messages")
    .select("id, author_name, channel, body, created_at")
    .eq("college_id", college.id)
    .order("created_at", { ascending: true })
    .limit(50);

  const messages: ChatMessageItem[] = (data ?? []).map((m: Record<string, unknown>) => ({
    id: String(m.id),
    author_name: String(m.author_name),
    channel: String(m.channel),
    body: String(m.body),
    created_at: String(m.created_at),
  }));

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="font-heading text-[32px] font-bold leading-tight text-[#0f172a]">
          Official campus chat
        </h1>
        <p className="text-[14px] text-[#475569]">
          College-scoped discussion board for {college.name}.
        </p>
      </div>

      <CampusChatClient
        collegeId={college.id}
        collegeSlug={college.slug}
        messages={messages}
      />
    </main>
  );
}
