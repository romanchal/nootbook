import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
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
            About Nootbook
          </h1>
          <p className="text-[16px] leading-[1.5] text-[#475569]">
            Nootbook is an academic resource platform for Indian engineering colleges, organizing department curricula, term papers, assignments, and previous year semester examination papers with strict multi-tenant campus isolation.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 space-y-2">
            <h2 className="font-heading text-[16px] font-semibold text-[#0f172a]">
              Structured curriculum
            </h2>
            <p className="text-[14px] leading-[1.5] text-[#475569]">
              Every branch is organized by year, semester, and examination stage: Term 1, Term 2, and Semester Exam.
            </p>
          </div>
          <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 space-y-2">
            <h2 className="font-heading text-[16px] font-semibold text-[#0f172a]">
              Campus isolation
            </h2>
            <p className="text-[14px] leading-[1.5] text-[#475569]">
              Each institution operates within its own verified namespace backed by database-level row security.
            </p>
          </div>
          <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 space-y-2">
            <h2 className="font-heading text-[16px] font-semibold text-[#0f172a]">
              Peer collaboration
            </h2>
            <p className="text-[14px] leading-[1.5] text-[#475569]">
              Students exchange verified study material and collaborate through campus tasks and notice boards.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
