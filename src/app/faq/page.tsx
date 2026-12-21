import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function FaqPage() {
  const faqs = [
    {
      q: "Why are Previous Year Questions (PYQ) only shown in Semester Exam?",
      a: "Term 1 and Term 2 are internal assessment stages with term papers and assignments. End-semester previous year question papers apply strictly to the Semester Exam stage.",
    },
    {
      q: "How is my college data separated from other institutions?",
      a: "Every department, year, semester, stage, and resource belongs to a single college tenant enforced by database Row Level Security.",
    },
    {
      q: "Can colleges offer more than 4 years?",
      a: "Yes. Institutions can configure between 4 and 8 years depending on their autonomous program structure.",
    },
    {
      q: "Who approves uploaded question papers?",
      a: "Uploaded documents are reviewed by designated department and campus moderators before appearing in the verified repository.",
    },
  ];

  return (
    <div className="hermes-light min-h-screen flex flex-col bg-white text-[#0f172a] font-sans">
      <header className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="font-heading text-[16px] font-bold text-[#0f172a]">
            Nootbook
          </Link>
          <Link href="/login">
            <Button size="sm">Sign in</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12 space-y-8">
        <div className="space-y-4 max-w-2xl">
          <Link href="/" className="text-[14px] text-[#1d4ed8] hover:underline">
            ← Back to colleges
          </Link>
          <h1 className="font-heading text-[32px] font-bold leading-tight text-[#0f172a]">
            Frequently asked questions
          </h1>
        </div>

        <div className="space-y-4 max-w-3xl">
          {faqs.map((item) => (
            <div
              key={item.q}
              className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 space-y-2"
            >
              <h2 className="font-heading text-[16px] font-semibold text-[#0f172a]">
                {item.q}
              </h2>
              <p className="text-[14px] leading-[1.5] text-[#475569]">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
