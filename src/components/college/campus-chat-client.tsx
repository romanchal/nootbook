"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { postCampusMessageAction } from "@/features/college/actions";

export interface ChatMessageItem {
  id: string;
  author_name: string;
  channel: string;
  body: string;
  created_at: string;
}

interface CampusChatClientProps {
  collegeId: string;
  collegeSlug: string;
  messages: ChatMessageItem[];
}

export function CampusChatClient({
  collegeId,
  collegeSlug,
  messages,
}: CampusChatClientProps) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSend(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!body.trim()) return;

    const formData = new FormData();
    formData.set("collegeId", collegeId);
    formData.set("collegeSlug", collegeSlug);
    formData.set("channel", "general");
    formData.set("body", body);

    startTransition(async () => {
      const res = await postCampusMessageAction(formData);
      if (res.error) {
        setError(res.error);
      } else {
        setBody("");
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="rounded-[12px] border border-[#e2e8f0] bg-white divide-y divide-[#e2e8f0]">
        {messages.length === 0 ? (
          <div className="p-6 text-[14px] text-[#475569]">
            No messages in this campus channel yet. Start a discussion below.
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="p-4 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-medium text-[#0f172a]">
                  {msg.author_name}
                </span>
                <span className="text-[12px] text-[#475569]">
                  {new Date(msg.created_at).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                  })}
                </span>
              </div>
              <p className="text-[14px] leading-[1.5] text-[#475569]">{msg.body}</p>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="rounded-[12px] border border-[#e2e8f0] bg-white p-4 space-y-3"
      >
        {error && <p className="text-[14px] text-[#dc2626]">{error}</p>}
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a message to your campus..."
            className="h-9 flex-1 rounded-md border border-[#e2e8f0] bg-white px-3 text-[14px] text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
          />
          <Button type="submit" disabled={isPending}>
            {isPending ? "Sending..." : "Send"}
          </Button>
        </div>
      </form>
    </div>
  );
}
