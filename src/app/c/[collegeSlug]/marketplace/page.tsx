import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCollegeBySlug } from "@/features/college/queries";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPaiseToRupees } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function CollegeMarketplacePage({
  params,
}: {
  params: Promise<{ collegeSlug: string }>;
}) {
  const { collegeSlug } = await params;
  const college = await getCollegeBySlug(collegeSlug);
  if (!college) notFound();

  const tasks = await db.task.findMany({
    where: { collegeId: college.id },
    orderBy: { createdAt: "desc" },
    take: 24,
    include: {
      subject: { select: { name: true, code: true } },
      student: { select: { name: true } },
      _count: { select: { bids: true } },
    },
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="font-heading text-[32px] font-bold leading-tight text-[#0f172a]">
            Campus marketplace
          </h1>
          <p className="text-[14px] text-[#475569]">
            Peer-to-peer academic formatting, notes, and tutoring tasks within {college.name}.
          </p>
        </div>

        <Link href="/tasks/new">
          <Button>Post task</Button>
        </Link>
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 space-y-3">
          <p className="text-[14px] text-[#475569]">
            No active marketplace tasks posted for this campus yet.
          </p>
          <Link href="/tasks/new">
            <Button variant="outline" size="sm">
              Create first task
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <Link
              key={task.id}
              href={`/tasks/${task.id}`}
              className="group flex flex-col justify-between gap-4 rounded-[12px] border border-[#e2e8f0] bg-white p-6 transition-shadow hover:shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary">{task.status}</Badge>
                  <span className="font-heading text-[16px] font-semibold text-[#0f172a]">
                    {formatPaiseToRupees(task.budgetPaise)}
                  </span>
                </div>
                <h2 className="font-heading text-[16px] font-semibold text-[#0f172a] group-hover:text-[#1d4ed8] transition-colors">
                  {task.title}
                </h2>
                <p className="text-[14px] text-[#475569] line-clamp-2">
                  {task.description}
                </p>
              </div>
              <p className="text-[12px] font-medium text-[#475569] pt-2 border-t border-[#e2e8f0]">
                {task.student.name} · {task._count.bids} bids
              </p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
