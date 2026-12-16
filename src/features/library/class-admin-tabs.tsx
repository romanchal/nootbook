"use client";

import { useState } from "react";
import { PendingQueueItem } from "./pending-queue-item";
import { ReportsList } from "@/features/admin/reports-list";
import { AuditLogViewer } from "@/features/admin/audit-log-viewer";
import type { ComponentProps } from "react";

interface ClassAdminTabsProps {
  queue: ComponentProps<typeof PendingQueueItem>["resource"][];
  reports: ComponentProps<typeof ReportsList>["reports"];
  logs: ComponentProps<typeof AuditLogViewer>["logs"];
}

export function ClassAdminTabs({ queue, reports, logs }: ClassAdminTabsProps) {
  const [activeTab, setActiveTab] = useState<"QUEUE" | "REPORTS" | "LOGS">("QUEUE");

  const openReportsCount = reports.filter((r) => r.status === "OPEN").length;

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-hairline)] pb-4 text-sm">
        <button
          type="button"
          onClick={() => setActiveTab("QUEUE")}
          className={`rounded-[var(--radius-inner)] px-3.5 py-1.5 font-medium transition-colors cursor-pointer ${
            activeTab === "QUEUE"
              ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
              : "border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          Pending queue ({queue.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("REPORTS")}
          className={`rounded-[var(--radius-inner)] px-3.5 py-1.5 font-medium transition-colors cursor-pointer ${
            activeTab === "REPORTS"
              ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
              : "border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          Reported content ({openReportsCount})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("LOGS")}
          className={`rounded-[var(--radius-inner)] px-3.5 py-1.5 font-medium transition-colors cursor-pointer ${
            activeTab === "LOGS"
              ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
              : "border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          Moderation history ({logs.length})
        </button>
      </div>

      {activeTab === "QUEUE" && (
        <section className="space-y-4">
          {queue.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Review queue is empty
              </h3>
              <p className="mx-auto max-w-sm text-sm text-[var(--text-secondary)]">
                All student uploads have been reviewed. New papers submitted by classmates will appear here.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {queue.map((res) => (
                <PendingQueueItem key={res.id} resource={res} />
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === "REPORTS" && <ReportsList reports={reports} />}

      {activeTab === "LOGS" && <AuditLogViewer logs={logs} />}
    </div>
  );
}
