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
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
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
    {
      id: "OVERVIEW",
      label: "Platform Overview",
      icon: LayoutDashboard,
      group: "CAMPUS",
    },
    {
      id: "COLLEGES",
      label: "Colleges & Tenants",
      icon: Building2,
      badge: colleges.length,
      group: "CAMPUS",
    },
    {
      id: "USERS",
      label: "Global Users & Roles",
      icon: Users,
      badge: users.length,
      group: "GOVERNANCE",
    },
    {
      id: "REPORTS",
      label: "Reports & Moderation",
      icon: AlertTriangle,
      badge: openReportsCount,
      badgeColor: "destructive",
      group: "GOVERNANCE",
    },
    {
      id: "DISPUTES",
      label: "Disputes & Escrow",
      icon: Scale,
      badge: openDisputesCount,
      badgeColor: "warning",
      group: "GOVERNANCE",
    },
    {
      id: "FINANCE",
      label: "Commission & Ledger",
      icon: Coins,
      group: "SYSTEM",
    },
    {
      id: "AUDIT",
      label: "System Audit Trail",
      icon: History,
      badge: logs.length,
      group: "SYSTEM",
    },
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
      {/* ======================================================== */}
      {/* 1. PLATFORM OVERVIEW DASHBOARD VIEW (3D Glossy Light-Blue) */}
      {/* ======================================================== */}
      {activeTab === "OVERVIEW" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide">
                Platform Super Console Overview
              </h2>
              <p className="text-xs text-purple-300/80 font-medium">
                Multi-college infrastructure, escrow audits, and system security
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/admin/college"
                className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white shadow-[0_0_15px_rgba(0,210,255,0.3)] hover:scale-[1.02] transition-all"
              >
                🏛️ Open PBCOE Campus Admin
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 7 Columns: Colleges & Commission Summary */}
            <div className="lg:col-span-7 space-y-6">
              {/* Colleges Registry Summary */}
              <div className="glass-widget-3d p-6 relative">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div>
                    <h3 className="font-heading text-base font-bold text-white">
                      Registered Campus Tenants
                    </h3>
                    <p className="text-xs text-slate-400">
                      {colleges.length} active college institutions
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("COLLEGES")}
                    className="text-xs font-bold text-cyan-400 hover:text-cyan-300 hover:underline"
                  >
                    Manage Colleges →
                  </button>
                </div>
                <div className="pt-4 space-y-2.5">
                  {colleges.map((col) => (
                    <div
                      key={col.id}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3.5 hover:border-cyan-400/30 hover:bg-white/10 transition-all"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-white">
                            {col.name}
                          </span>
                          <span className="glow-badge-cyan px-2 py-0.5 text-[10px] font-bold rounded-lg">
                            {col.city}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Slug: /{col.slug}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-cyan-400">
                          {col._count.departments} Departments
                        </span>
                        <div className="text-[10px] text-slate-400">
                          {col._count.users} Users
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Commission Config Quick Glance */}
              <div className="glass-widget-3d p-6 relative">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div>
                    <h3 className="font-heading text-base font-bold text-white">
                      Marketplace Commission Parameters
                    </h3>
                    <p className="text-xs text-slate-400">
                      Double-entry fee deductions on completed student tasks
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("FINANCE")}
                    className="text-xs font-bold text-cyan-400 hover:text-cyan-300 hover:underline"
                  >
                    Edit Commission →
                  </button>
                </div>
                <div className="pt-4 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <span className="text-xs text-slate-400">Platform Commission</span>
                    <div className="font-heading text-2xl font-extrabold text-cyan-400 mt-1">
                      {commissionConfig.commissionBps / 100}%
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {commissionConfig.commissionBps} basis points
                    </span>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <span className="text-xs text-slate-400">Fixed Platform Fee</span>
                    <div className="font-heading text-2xl font-extrabold text-white mt-1">
                      ₹{(commissionConfig.fixedFeePaise / 100).toFixed(2)}
                    </div>
                    <span className="text-[10px] text-slate-400">
                      per completed escrow task
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Global Activity & Security */}
            <div className="lg:col-span-5 space-y-6">
              <div className="glass-widget-3d p-6 relative">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div>
                    <h3 className="font-heading text-base font-bold text-white">
                      System Audit Stream
                    </h3>
                    <p className="text-xs text-slate-400">Latest platform-wide actions</p>
                  </div>
                  <button
                    onClick={() => setActiveTab("AUDIT")}
                    className="text-xs font-bold text-cyan-400 hover:text-cyan-300 hover:underline"
                  >
                    View All →
                  </button>
                </div>
                <div className="pt-4">
                  <AuditLogViewer logs={logs.slice(0, 5)} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. COLLEGES & TENANTS VIEW                                */}
      {/* ======================================================== */}
      {activeTab === "COLLEGES" && (
        <CollegesManager colleges={colleges} />
      )}

      {/* ======================================================== */}
      {/* 3. GLOBAL USERS & ROLES VIEW                             */}
      {/* ======================================================== */}
      {activeTab === "USERS" && (
        <UsersManager users={users} isSuperAdmin={true} />
      )}

      {/* ======================================================== */}
      {/* 4. REPORTS & CONTENT MODERATION VIEW                     */}
      {/* ======================================================== */}
      {activeTab === "REPORTS" && (
        <ReportsList reports={reports} />
      )}

      {/* ======================================================== */}
      {/* 5. DISPUTES & ESCROW SETTLEMENT VIEW                     */}
      {/* ======================================================== */}
      {activeTab === "DISPUTES" && (
        <DisputesManager disputes={disputes} />
      )}

      {/* ======================================================== */}
      {/* 6. COMMISSION & FINANCIAL LEDGER VIEW                    */}
      {/* ======================================================== */}
      {activeTab === "FINANCE" && (
        <CommissionManager
          initialBps={commissionConfig.commissionBps}
          initialFixedPaise={commissionConfig.fixedFeePaise}
        />
      )}

      {/* ======================================================== */}
      {/* 7. IMMUTABLE PLATFORM AUDIT LOG VIEW                     */}
      {/* ======================================================== */}
      {activeTab === "AUDIT" && (
        <AuditLogViewer logs={logs} />
      )}
    </ShadcnAdminLayout>
  );
}
