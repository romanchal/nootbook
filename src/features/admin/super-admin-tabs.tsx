"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Building2,
  Users,
  AlertTriangle,
  Scale,
  Coins,
  History,
} from "lucide-react";
import {
  ShadcnAdminLayout,
  type AdminTabItem,
} from "@/components/admin/shadcn-admin-layout";
import { AuditLogViewer } from "./audit-log-viewer";
import { ReportsList } from "./reports-list";
import { UsersManager } from "./users-manager";
import { CommissionManager } from "./commission-manager";
import { CollegesManager } from "./colleges-manager";
import { DisputesManager } from "@/features/disputes/disputes-manager";
import type { ComponentProps } from "react";

interface SuperAdminTabsProps {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    collegeName?: string | null;
    collegeCity?: string | null;
    roles?: { name: string }[];
  };
  logs: ComponentProps<typeof AuditLogViewer>["logs"];
  reports: ComponentProps<typeof ReportsList>["reports"];
  users: ComponentProps<typeof UsersManager>["users"];
  colleges: ComponentProps<typeof CollegesManager>["colleges"];
  disputes: ComponentProps<typeof DisputesManager>["disputes"];
  commissionConfig: {
    commissionBps: number;
    fixedFeePaise: number;
  };
}

export function SuperAdminTabs({
  user,
  logs,
  reports,
  users,
  colleges,
  disputes,
  commissionConfig,
}: SuperAdminTabsProps) {
  const [activeTab, setActiveTab] = useState("OVERVIEW");

  const openReportsCount = reports.filter((r) => r.status === "OPEN").length;
  const openDisputesCount = disputes.filter((d) => d.status === "OPEN").length;

  const tabs: AdminTabItem[] = [
    { id: "OVERVIEW", label: "Overview", icon: LayoutDashboard, group: "CAMPUS" },
    { id: "COLLEGES", label: "Colleges", icon: Building2, badge: colleges.length, group: "CAMPUS" },
    { id: "USERS", label: "Users and roles", icon: Users, badge: users.length, group: "GOVERNANCE" },
    { id: "REPORTS", label: "Reports", icon: AlertTriangle, badge: openReportsCount, group: "GOVERNANCE" },
    { id: "DISPUTES", label: "Disputes", icon: Scale, badge: openDisputesCount, group: "GOVERNANCE" },
    { id: "FINANCE", label: "Commission", icon: Coins, group: "SYSTEM" },
    { id: "AUDIT", label: "Audit log", icon: History, badge: logs.length, group: "SYSTEM" },
  ];

  return (
    <ShadcnAdminLayout
      user={user}
      type="SUPER"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      tabs={tabs}
      stats={{
        deptCount: colleges.length,
        usersCount: users.length,
        openReportsCount,
        openDisputesCount,
        auditLogsCount: logs.length,
        collegesCount: colleges.length,
      }}
    >
      {activeTab === "OVERVIEW" && (
        <div className="space-y-8">
          <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Platform overview
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Multi-college tenants, commission rules, and system audit records
              </p>
            </div>
            <Link
              href="/admin/college"
              className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold hover:bg-[var(--accent-hover)]"
            >
              Open college admin
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_1fr]">
            <div className="space-y-8">
              <div>
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    Registered campus tenants
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("COLLEGES")}
                    className="text-sm font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                  >
                    Manage colleges
                  </button>
                </div>

                <div className="divide-y divide-[var(--border-subtle)]">
                  {colleges.map((col) => (
                    <div key={col.id} className="flex items-center justify-between py-3 text-sm">
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">{col.name}</p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {col.city} · /{col.slug}
                        </p>
                      </div>
                      <div className="text-right text-xs tabular-nums text-[var(--text-secondary)] shrink-0">
                        <div className="font-semibold text-[var(--text-primary)]">
                          {col._count.departments} departments
                        </div>
                        <div>{col._count.users} users</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    Commission parameters
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("FINANCE")}
                    className="text-sm font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                  >
                    Edit commission
                  </button>
                </div>

                <div className="divide-y divide-[var(--border-subtle)]">
                  <div className="property-row">
                    <span className="text-[var(--text-secondary)]">Platform commission</span>
                    <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                      {commissionConfig.commissionBps / 100}% ({commissionConfig.commissionBps} bps)
                    </span>
                  </div>
                  <div className="property-row">
                    <span className="text-[var(--text-secondary)]">Fixed platform fee</span>
                    <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                      ₹{(commissionConfig.fixedFeePaise / 100).toFixed(2)} per completed task
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  System audit stream
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab("AUDIT")}
                  className="text-sm font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              <div className="pt-3">
                <AuditLogViewer logs={logs.slice(0, 5)} />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "COLLEGES" && <CollegesManager colleges={colleges} />}
      {activeTab === "USERS" && <UsersManager users={users} isSuperAdmin={true} />}
      {activeTab === "REPORTS" && <ReportsList reports={reports} />}
      {activeTab === "DISPUTES" && <DisputesManager disputes={disputes} />}
      {activeTab === "FINANCE" && (
        <CommissionManager
          initialBps={commissionConfig.commissionBps}
          initialFixedPaise={commissionConfig.fixedFeePaise}
        />
      )}
      {activeTab === "AUDIT" && <AuditLogViewer logs={logs} />}
    </ShadcnAdminLayout>
  );
}
