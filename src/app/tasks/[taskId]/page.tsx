import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireAppUser } from "@/features/auth/guards";
import { isMarketplaceWalletEnabled } from "@/lib/features";
import { getTaskDetails } from "@/features/tasks/queries";
import { TASK_STATUS_META, TASK_TYPE_META, formatDeadline } from "@/features/tasks/format";
import { formatPaiseToRupees } from "@/lib/money";
import { BidsList } from "@/features/tasks/bids-list";
import { BidForm } from "@/features/tasks/bid-form";
import { DeliveryBox } from "@/features/tasks/delivery-box";
import { ReviewBox } from "@/features/tasks/review-box";
import { DisputeBanner } from "@/features/disputes/dispute-banner";
import { OpenDisputeDialog } from "@/features/disputes/open-dispute-dialog";
import { cancelTaskAction } from "@/features/tasks/actions";
import { Button } from "@/components/ui/button";
import { AppNavbar } from "@/components/layout/app-navbar";

export const dynamic = "force-dynamic";

interface TaskPageProps {
  params: Promise<{ taskId: string }>;
}

export default async function TaskDetailPage({ params }: TaskPageProps) {
  if (!isMarketplaceWalletEnabled) {
    redirect("/dashboard");
  }

  const user = await requireAppUser();
  const { taskId } = await params;

  if (!user.collegeId) {
    notFound();
  }

  const task = await getTaskDetails(user.collegeId, taskId);

  if (!task) {
    notFound();
  }

  const isOwner = task.studentId === user.id;
  const isEarner = user.roles.some((r) => r.name === "EARNER");
  const isAssignedEarner = task.earnerId === user.id;

  const typeMeta = TASK_TYPE_META[task.type];
  const statusMeta = TASK_STATUS_META[task.status];
  const deadlineInfo = formatDeadline(task.deadline);

  const myExistingBid = task.bids.find((b) => b.earnerId === user.id);
  const existingReview = task.reviews[0] || null;

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-20 lg:pb-12">
      <AppNavbar
        user={{
          id: user.id,
          name: user.name || "Student",
          email: user.email,
          collegeName: user.college?.name,
          collegeCity: user.college?.city,
          roles: user.roles,
        }}
      />

      <main className="mx-auto flex w-full max-w-[var(--container-max)] flex-col gap-8 px-4 py-8 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Link href="/dashboard" className="hover:text-[var(--text-primary)]">
            Dashboard
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <Link href="/tasks" className="hover:text-[var(--text-primary)]">
            Marketplace
          </Link>
          {isOwner && (
            <>
              <span className="text-[var(--text-muted)]">/</span>
              <Link href="/tasks/my" className="hover:text-[var(--text-primary)]">
                My tasks
              </Link>
            </>
          )}
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-semibold text-[var(--text-primary)] truncate max-w-[220px]">
            {task.title}
          </span>
        </nav>

        <section className="atelier-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--text-secondary)]">
                <span className="rounded-[var(--radius-badge)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-primary)]">
                  {typeMeta?.label ?? task.type}
                </span>
                <span className="font-medium text-[var(--text-primary)]">
                  {statusMeta.label}
                </span>
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
                {task.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--text-secondary)]">
                <span>
                  Posted by <strong className="text-[var(--text-primary)]">{task.student.name}</strong>
                </span>
                {task.subject && <span>· {task.subject.name}</span>}
                <span className={`tabular-nums ${deadlineInfo.isPast ? "text-[var(--status-danger)] font-semibold" : ""}`}>
                  · Deadline: {new Date(task.deadline).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} ({deadlineInfo.text})
                </span>
              </div>
            </div>

            <div className="text-left sm:text-right shrink-0">
              <span className="text-xs text-[var(--text-secondary)] block">Task budget</span>
              <span className="font-display text-3xl font-semibold tabular-nums text-[var(--text-primary)]">
                {formatPaiseToRupees(task.budgetPaise)}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-sm text-[var(--text-primary)]">
            <h2 className="text-sm font-semibold text-[var(--text-secondary)]">Scope</h2>
            <p className="max-w-[65ch] whitespace-pre-wrap leading-relaxed [text-wrap:pretty]">
              {task.description}
            </p>
          </div>

          {isOwner && task.status === "OPEN" && (
            <form
              action={async () => {
                "use server";
                await cancelTaskAction(taskId);
              }}
              className="flex justify-end border-t border-[var(--border-hairline)] pt-4"
            >
              <Button
                size="sm"
                variant="outline"
                className="text-[var(--status-danger)] border-[var(--border-hairline)]"
              >
                Cancel task
              </Button>
            </form>
          )}
        </section>

        {task.escrowHold && (
          <section className="atelier-card flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-sm">
            <div>
              <p className="font-semibold text-[var(--text-primary)]">
                Escrow hold ({task.escrowHold.status})
              </p>
              <p className="text-sm text-[var(--text-secondary)] tabular-nums">
                {formatPaiseToRupees(task.escrowHold.amountPaise)} held in double-entry escrow until acceptance.
              </p>
            </div>
            <span className="font-mono text-xs text-[var(--text-secondary)]">
              {task.escrowHold.paymentId}
            </span>
          </section>
        )}

        {task.dispute && <DisputeBanner dispute={task.dispute} />}

        <DeliveryBox
          taskId={task.id}
          status={task.status}
          isOwner={isOwner}
          isAssignedEarner={isAssignedEarner}
          earnerName={task.earner?.name}
        />

        {(task.status === "ASSIGNED" || task.status === "DELIVERED") &&
          !task.dispute &&
          (isOwner || isAssignedEarner) && (
            <OpenDisputeDialog
              taskId={task.id}
              isOwner={isOwner}
              isEarner={isAssignedEarner}
            />
          )}

        {task.status === "ACCEPTED" && (
          <ReviewBox
            taskId={task.id}
            isOwner={isOwner}
            earnerName={task.earner?.name}
            existingReview={existingReview}
          />
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              Proposals and bids
            </h2>
            <span className="text-sm text-[var(--text-secondary)] tabular-nums">
              {task.bids.length} {task.bids.length === 1 ? "bid" : "bids"}
            </span>
          </div>

          {!isOwner && isEarner && task.status === "OPEN" && !deadlineInfo.isPast && (
            <BidForm
              taskId={task.id}
              defaultAmountRupees={Math.round(task.budgetPaise / 100)}
              existingBid={myExistingBid}
            />
          )}

          {!isOwner && !isEarner && task.status === "OPEN" && (
            <div className="atelier-card p-5 text-center text-sm text-[var(--text-secondary)]">
              Apply for the{" "}
              <Link href="/earner" className="font-semibold text-[var(--accent-primary)] hover:underline">
                earner workspace
              </Link>{" "}
              to submit bids on open tasks.
            </div>
          )}

          <BidsList
            taskId={task.id}
            taskStatus={task.status}
            bids={task.bids}
            isOwner={isOwner}
          />
        </section>
      </main>
    </div>
  );
}
