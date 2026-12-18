import { requireAppUser } from "@/features/auth/guards";
import { db } from "@/lib/db";
import { formatPaiseToRupees } from "@/lib/money";
import { formatFileSize, RESOURCE_TYPE_META } from "@/features/library/format";
import { TASK_STATUS_META, TASK_TYPE_META } from "@/features/tasks/format";
import {
  hasClassAdminAccess,
  hasCollegeAdminAccess,
  hasEarnerAccess,
  isSuperAdmin,
} from "@/lib/authz";
import {
  DashboardWorkspace,
  type DashboardActivityItem,
  type DashboardTableItem,
} from "@/components/dashboard/dashboard-workspace";
import { isMarketplaceWalletEnabled } from "@/lib/features";

export const dynamic = "force-dynamic";

function formatShortDate(value: Date): string {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export default async function DashboardPage() {
  const user = await requireAppUser();

  const collegeName = user.college?.name ?? "No college assigned";
  const collegeCity = user.college?.city ?? "Nagpur";
  const roles = user.roles;

  const canEarner = hasEarnerAccess(roles, user.collegeId ?? undefined);
  const canClassAdmin = user.collegeId
    ? hasClassAdminAccess(roles, user.collegeId)
    : false;
  const canCollegeAdmin = user.collegeId
    ? hasCollegeAdminAccess(roles, user.collegeId)
    : false;
  const canSuperAdmin = isSuperAdmin(roles);

  const [
    wallet,
    myTasksCount,
    bookmarksCount,
    verifiedResourcesCount,
    activeBranchesCount,
    recentResources,
    recentTasks,
    recentLedger,
  ] = await Promise.all([
    isMarketplaceWalletEnabled && user.collegeId
      ? db.wallet.findFirst({
          where: { userId: user.id, collegeId: user.collegeId },
          select: { availablePaise: true, pendingPaise: true },
        })
      : Promise.resolve(null),
    isMarketplaceWalletEnabled && user.collegeId
      ? db.task.count({
          where: { studentId: user.id, collegeId: user.collegeId },
        })
      : Promise.resolve(0),
    db.bookmark.count({
      where: { userId: user.id },
    }),
    user.collegeId
      ? db.resource.count({
          where: { collegeId: user.collegeId, status: "APPROVED" },
        })
      : Promise.resolve(0),
    user.collegeId
      ? db.department.count({
          where: { collegeId: user.collegeId, active: true },
        })
      : Promise.resolve(0),
    user.collegeId
      ? db.resource.findMany({
          where: { collegeId: user.collegeId, status: "APPROVED" },
          orderBy: { updatedAt: "desc" },
          take: 6,
          include: {
            department: { select: { code: true, name: true } },
            class: { select: { semester: true } },
            subject: { select: { id: true, name: true, code: true } },
            uploader: { select: { name: true } },
          },
        })
      : Promise.resolve([]),
    isMarketplaceWalletEnabled && user.collegeId
      ? db.task.findMany({
          where: { collegeId: user.collegeId },
          orderBy: { updatedAt: "desc" },
          take: 6,
          include: {
            subject: { select: { name: true, code: true } },
            student: { select: { name: true } },
            _count: { select: { bids: true } },
          },
        })
      : Promise.resolve([]),
    isMarketplaceWalletEnabled && user.collegeId
      ? db.ledgerEntry.findMany({
          where: { collegeId: user.collegeId, userId: user.id },
          orderBy: { createdAt: "desc" },
          take: 4,
          include: {
            task: { select: { id: true, title: true } },
          },
        })
      : Promise.resolve([]),
  ]);

  const availableBalancePaise = wallet?.availablePaise ?? 0;
  const pendingEscrowPaise = wallet?.pendingPaise ?? 0;
  const firstName = user.name ? user.name.split(" ")[0] : "Student";

  const activities: DashboardActivityItem[] = [
    ...recentLedger.map((entry) => {
      const isCredit = entry.creditPaise > 0;
      const amount = formatPaiseToRupees(isCredit ? entry.creditPaise : entry.debitPaise);
      return {
        id: `ledger-${entry.id}`,
        text: entry.task
          ? `${entry.task.title} (${isCredit ? "+" : "-"}${amount})`
          : `${entry.note || entry.reference} (${isCredit ? "+" : "-"}${amount})`,
        timestamp: formatShortDate(entry.createdAt),
        href: entry.task ? `/tasks/${entry.task.id}` : "/wallet",
      };
    }),
    ...recentResources.slice(0, Math.max(0, 4 - recentLedger.length)).map((res) => ({
      id: `res-act-${res.id}`,
      text: `Published ${res.title} (${res.department.code} Sem ${res.class.semester})`,
      timestamp: formatShortDate(res.updatedAt),
      href: `/library/${res.department.code.toLowerCase()}/subject/${res.subject.id}`,
    })),
  ].slice(0, 4);

  const items: DashboardTableItem[] = [
    ...recentResources.map((res) => {
      const typeLabel = RESOURCE_TYPE_META[res.type]?.label ?? res.type;
      return {
        id: `res-${res.id}`,
        kind: "LIBRARY" as const,
        title: res.title,
        scope: `${res.department.code} · Sem ${res.class.semester}`,
        metric: `${formatFileSize(res.fileSize)} · ${res.downloadCount} downloads`,
        status: res.verifiedBadge ? "Verified" : "Published",
        statusTone: res.verifiedBadge ? ("success" as const) : ("active" as const),
        updated: formatShortDate(res.updatedAt),
        description:
          res.description ||
          `${typeLabel} for ${res.subject.name}${res.subject.code ? ` (${res.subject.code})` : ""}.`,
        href: `/library/${res.department.code.toLowerCase()}/subject/${res.subject.id}`,
        details: [
          { key: "Category", value: typeLabel },
          { key: "Subject", value: res.subject.code || res.subject.name },
          { key: "Department", value: `${res.department.code} · Sem ${res.class.semester}` },
          { key: "File size", value: formatFileSize(res.fileSize) },
          { key: "Uploader", value: res.uploader.name },
        ],
      };
    }),
    ...recentTasks.map((task) => {
      const typeLabel = TASK_TYPE_META[task.type]?.label ?? task.type;
      const statusLabel = TASK_STATUS_META[task.status]?.label ?? task.status;
      return {
        id: `task-${task.id}`,
        kind: "TASK" as const,
        title: task.title,
        scope: task.subject?.name || typeLabel,
        metric: formatPaiseToRupees(task.budgetPaise),
        status: statusLabel,
        statusTone:
          task.status === "OPEN" || task.status === "ACCEPTED"
            ? ("success" as const)
            : task.status === "ASSIGNED" || task.status === "DELIVERED"
              ? ("active" as const)
              : ("muted" as const),
        updated: formatShortDate(task.updatedAt),
        description: task.description,
        href: `/tasks/${task.id}`,
        details: [
          { key: "Category", value: typeLabel },
          { key: "Status", value: statusLabel },
          { key: "Bounty", value: formatPaiseToRupees(task.budgetPaise) },
          { key: "Bids", value: `${task._count.bids}` },
          { key: "Requester", value: task.student.name },
        ],
      };
    }),
  ];

  return (
    <DashboardWorkspace
      user={{
        id: user.id,
        name: user.name || "Student",
        firstName,
        email: user.email,
        collegeName,
        collegeCity,
        canEarner,
        canClassAdmin,
        canCollegeAdmin,
        canSuperAdmin,
      }}
      metrics={{
        availableBalance: formatPaiseToRupees(availableBalancePaise),
        pendingEscrow: formatPaiseToRupees(pendingEscrowPaise),
        myTasksCount,
        bookmarksCount,
        verifiedResourcesCount,
        activeBranchesCount,
      }}
      activities={activities}
      items={items}
    />
  );
}
