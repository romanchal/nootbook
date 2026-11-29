"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  Users,
  AlertTriangle,
  Scale,
  History,
  CheckCircle2,
  Clock,
  Sparkles,
  Printer,
  Download,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import {
  ShadcnAdminLayout,
  type AdminTabItem,
} from "@/components/admin/shadcn-admin-layout";
import { AuditLogViewer } from "./audit-log-viewer";
import { ReportsList } from "./reports-list";
import { UsersManager } from "./users-manager";
import { DisputesManager } from "@/features/disputes/disputes-manager";
import { PBCOE_PAPERS } from "@/features/library/pbcoe-exam-papers-data";
import { ExamPaperModalTrigger } from "@/features/library/exam-paper-modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ComponentProps } from "react";

interface CollegeAdminTabsProps {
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
  disputes: ComponentProps<typeof DisputesManager>["disputes"];
  departments: Array<{
    id: string;
    name: string;
    code: string;
    slug?: string;
    active: boolean;
    semesters?: number;
    _count?: { subjects: number; resources: number };
  }>;
}

const DEPT_FALLBACK = [
  { code: "AI", name: "Artificial Intelligence", active: true, semesters: 8, slug: "ai" },
  { code: "CSE", name: "Computer Science and Engineering", active: false, semesters: 8, slug: "cse" },
  { code: "IT", name: "Information Technology", active: false, semesters: 8, slug: "it" },
  { code: "EE", name: "Electrical Engineering", active: false, semesters: 8, slug: "ee" },
  { code: "ECE", name: "Electronics & Communication", active: false, semesters: 8, slug: "ece" },
  { code: "ETC", name: "Electronics & Telecommunication", active: false, semesters: 8, slug: "etc" },
  { code: "CIVIL", name: "Civil Engineering", active: false, semesters: 8, slug: "civil" },
  { code: "MECH", name: "Mechanical Engineering", active: false, semesters: 8, slug: "mech" },
];

export function CollegeAdminTabs({
  user,
  logs,
  reports,
  users,
  disputes,
  departments,
}: CollegeAdminTabsProps) {
  const [activeTab, setActiveTab] = useState("OVERVIEW");

  const openReportsCount = reports.filter((r) => r.status === "OPEN").length;
  const openDisputesCount = disputes.filter((d) => d.status === "OPEN").length;
  const classAdminsCount = users.filter((u) =>
    u.roles.some((r) => r.name === "CLASS_ADMIN")
  ).length;

  const depts = departments.length > 0 ? departments : DEPT_FALLBACK;
  const papersList = Object.values(PBCOE_PAPERS);

  const tabs: AdminTabItem[] = [
    {
      id: "OVERVIEW",
      label: "Campus Overview",
      icon: LayoutDashboard,
      group: "CAMPUS",
    },
    {
      id: "BRANCHES",
      label: "8 Engineering Branches",
      icon: GraduationCap,
      badge: depts.length,
      group: "CAMPUS",
    },
    {
      id: "PAPERS",
      label: "Exam Papers (Sem 3)",
      icon: BookOpen,
      badge: papersList.length,
      group: "CAMPUS",
    },
    {
      id: "USERS",
      label: "Students & Admins",
      icon: Users,
      badge: users.length,
      group: "GOVERNANCE",
    },
    {
      id: "REPORTS",
      label: "Reports & Flags",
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
      id: "AUDIT",
      label: "Immutable Audit Log",
      icon: History,
      badge: logs.length,
      group: "SYSTEM",
    },
  ];

  return (
    <ShadcnAdminLayout
      user={user}
      type="COLLEGE"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      tabs={tabs}
      stats={{
        deptCount: depts.length,
        usersCount: users.length,
        classAdminsCount,
        openReportsCount,
        openDisputesCount,
        auditLogsCount: logs.length,
      }}
    >
      {/* ======================================================== */}
      {/* 1. OVERVIEW DASHBOARD VIEW (3D Glossy Light-Blue)        */}
      {/* ======================================================== */}
      {activeTab === "OVERVIEW" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide">
                Campus Dashboard Overview
              </h2>
              <p className="text-xs text-cyan-300/80 font-medium">
                Priyadarshini Bhagwati College of Engineering, Nagpur (AUTONOMOUS)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab("USERS")}
                className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white hover:from-blue-500 hover:to-cyan-400 transition-all shadow-[0_0_15px_rgba(0,210,255,0.3)] cursor-pointer"
              >
                + Assign Class Admin
              </button>
              <button
                onClick={() => setActiveTab("PAPERS")}
                className="rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-bold text-slate-200 transition-all cursor-pointer"
              >
                Inspect Papers
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 7 Columns: Department & Papers Status */}
            <div className="lg:col-span-7 space-y-6">
              {/* Engineering Branches Status */}
              <div className="glass-widget-3d p-6 relative">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div>
                    <h3 className="font-heading text-base font-bold text-white">
                      Autonomous Engineering Departments
                    </h3>
                    <p className="text-xs text-slate-400">
                      8 branches configured for autonomous curriculum &amp; library
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("BRANCHES")}
                    className="text-xs font-bold text-cyan-400 hover:text-cyan-300 hover:underline"
                  >
                    View All →
                  </button>
                </div>
                <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {depts.slice(0, 6).map((dept) => (
                    <div
                      key={dept.code}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3.5 hover:border-cyan-400/30 hover:bg-white/10 transition-all"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-xs font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-lg border border-cyan-400/20">
                          {dept.code}
                        </span>
                        <span className="text-xs font-semibold text-slate-200 truncate">
                          {dept.name}
                        </span>
                      </div>
                      {dept.active ? (
                        <span className="glow-badge-emerald px-2 py-0.5 text-[10px] font-bold rounded-lg shrink-0">
                          Live
                        </span>
                      ) : (
                        <span className="bg-white/5 border border-white/10 text-slate-400 px-2 py-0.5 text-[10px] rounded-lg shrink-0">
                          Review
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Official Semester 3 Papers Summary */}
              <div className="glass-widget-3d p-6 relative">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div>
                    <h3 className="font-heading text-base font-bold text-white">
                      Semester 3 Exam Papers Repository
                    </h3>
                    <p className="text-xs text-slate-400">
                      Official Term I &amp; II papers with Bloom&apos;s Taxonomy breakdown
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("PAPERS")}
                    className="text-xs font-bold text-cyan-400 hover:text-cyan-300 hover:underline"
                  >
                    Manage 7 Papers →
                  </button>
                </div>
                <div className="pt-4 space-y-2.5">
                  {papersList.slice(0, 3).map((paper) => (
                    <div
                      key={paper.id}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3.5 hover:bg-white/10 transition-all"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-cyan-400">
                            {paper.courseCode}
                          </span>
                          <span className={paper.term === "Term I" ? "glow-badge-cyan px-2 py-0.2 text-[10px] rounded-md font-bold" : "glow-badge-blue px-2 py-0.2 text-[10px] rounded-md font-bold"}>
                            {paper.term}
                          </span>
                        </div>
                        <div className="text-xs text-slate-300 mt-1 font-medium">
                          {paper.courseName}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-cyan-400">
                          {paper.maxMarks} Marks
                        </span>
                        <div className="text-[10px] text-slate-400">
                          {paper.duration}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Recent Audit & Activity */}
            <div className="lg:col-span-5 space-y-6">
              <div className="glass-widget-3d p-6 relative">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div>
                    <h3 className="font-heading text-base font-bold text-white">
                      Recent Campus Audit Activity
                    </h3>
                    <p className="text-xs text-slate-400">
                      Last 5 security &amp; moderation logs
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("AUDIT")}
                    className="text-xs font-bold text-cyan-400 hover:text-cyan-300 hover:underline"
                  >
                    Full Log →
                  </button>
                </div>
                <div className="pt-4">
                  <AuditLogViewer logs={logs.slice(0, 5)} />
                </div>
              </div>

              {/* Quick Escrow & Dispute Alert */}
              <div className="glass-widget-3d glass-widget-interactive p-6 relative border-cyan-500/30">
                <div className="flex items-center gap-2 pb-2">
                  <ShieldCheck className="h-5 w-5 text-cyan-400" />
                  <h4 className="text-sm font-bold text-white">Campus Double-Entry Escrow</h4>
                </div>
                <p className="text-xs text-slate-300/80 leading-relaxed pt-1">
                  All marketplace transactions for PBCOE students are held in isolated double-entry escrow with cryptographically audited paise precision.
                </p>
                <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/10 text-[11px] font-bold">
                  <span className="text-amber-400">Active Disputes: {openDisputesCount}</span>
                  <button
                    onClick={() => setActiveTab("DISPUTES")}
                    className="text-cyan-400 hover:underline"
                  >
                    Resolve Disputes →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. 8 ENGINEERING BRANCHES MANAGEMENT VIEW                */}
      {/* ======================================================== */}
      {activeTab === "BRANCHES" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">
                PBCOE Engineering Branches (8 Departments)
              </h2>
              <p className="text-xs text-slate-400">
                Control branch visibility, semester curricula, and exam papers
              </p>
            </div>
            <Link
              href="/library/ai"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white shadow-[0_0_15px_rgba(0,210,255,0.3)] hover:scale-[1.02] transition-all"
            >
              <span>Explore AI Live Library</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-white/10 overflow-hidden bg-white/5 backdrop-blur-md">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-white/10 bg-white/5">
                  <TableHead className="text-cyan-300">Code</TableHead>
                  <TableHead className="text-cyan-300">Branch Name</TableHead>
                  <TableHead className="text-cyan-300">Semesters</TableHead>
                  <TableHead className="text-cyan-300">Status</TableHead>
                  <TableHead className="text-right text-cyan-300">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {depts.map((dept) => (
                  <TableRow key={dept.code} className="glass-table-row">
                    <TableCell className="font-mono font-bold text-cyan-400">
                      {dept.code}
                    </TableCell>
                    <TableCell className="font-semibold text-white">
                      {dept.name}
                    </TableCell>
                    <TableCell className="text-slate-400">
                      {dept.semesters ?? 8} Semesters Available
                    </TableCell>
                    <TableCell>
                      {dept.active ? (
                        <span className="glow-badge-emerald px-2 py-0.5 text-[10px] font-bold rounded-lg inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Active / Live</span>
                        </span>
                      ) : (
                        <span className="bg-white/5 border border-white/10 text-slate-400 px-2 py-0.5 text-[10px] rounded-lg inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>Under Autonomous Review</span>
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {dept.active ? (
                        <Link
                          href={`/library/${dept.slug || dept.code.toLowerCase()}`}
                          className="text-xs font-bold text-cyan-400 hover:text-cyan-300 hover:underline"
                        >
                          Open Library →
                        </Link>
                      ) : (
                        <span className="text-[11px] text-slate-500">Curriculum Pending</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. OFFICIAL SEMESTER 3 EXAM PAPERS REPOSITORY VIEW       */}
      {/* ======================================================== */}
      {activeTab === "PAPERS" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">
                Official Semester 3 Exam Papers Repository (7 Papers)
              </h2>
              <p className="text-xs text-slate-400">
                Priyadarshini Bhagwati College of Engineering Autonomous Session 2026-27
              </p>
            </div>
            <a
              href="/papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-bold text-white shadow-[0_0_15px_rgba(0,210,255,0.3)] hover:scale-[1.02] transition-all"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Consolidated PDF</span>
            </a>
          </div>

          <div className="rounded-2xl border border-white/10 overflow-hidden bg-white/5 backdrop-blur-md">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-white/10 bg-white/5">
                  <TableHead className="text-cyan-300">Course Code</TableHead>
                  <TableHead className="text-cyan-300">Course Title</TableHead>
                  <TableHead className="text-cyan-300">Term</TableHead>
                  <TableHead className="text-cyan-300">Marks &amp; Duration</TableHead>
                  <TableHead className="text-cyan-300">Document No.</TableHead>
                  <TableHead className="text-right text-cyan-300">Inspect &amp; Print</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {papersList.map((paper) => (
                  <TableRow key={paper.id} className="glass-table-row">
                    <TableCell className="font-mono font-bold text-cyan-400">
                      {paper.courseCode}
                    </TableCell>
                    <TableCell className="font-semibold text-white">
                      {paper.courseName}
                    </TableCell>
                    <TableCell>
                      <span className={paper.term === "Term I" ? "glow-badge-cyan px-2 py-0.5 text-[10px] rounded-lg font-bold" : "glow-badge-blue px-2 py-0.5 text-[10px] rounded-lg font-bold"}>
                        {paper.term}
                      </span>
                    </TableCell>
                    <TableCell className="text-slate-300">
                      <span className="font-bold text-cyan-400">{paper.maxMarks} Marks</span>
                      <span className="text-[11px] text-slate-400 block">{paper.duration}</span>
                    </TableCell>
                    <TableCell className="font-mono text-[11px] text-slate-400">
                      {paper.docNumber}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <ExamPaperModalTrigger
                        paperId={paper.id}
                        buttonLabel="Sheet"
                      />
                      <Link
                        href={`/library/paper/${paper.id}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10 transition-colors"
                      >
                        <Printer className="h-3 w-3 text-cyan-400" />
                        <span>Print</span>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. STUDENTS & CLASS ADMINS MANAGEMENT                     */}
      {/* ======================================================== */}
      {activeTab === "USERS" && (
        <UsersManager users={users} isSuperAdmin={false} />
      )}

      {/* ======================================================== */}
      {/* 5. REPORTS & CONTENT FLAGS                                */}
      {/* ======================================================== */}
      {activeTab === "REPORTS" && (
        <ReportsList reports={reports} />
      )}

      {/* ======================================================== */}
      {/* 6. TASK DISPUTES & ESCROW SETTLEMENT                      */}
      {/* ======================================================== */}
      {activeTab === "DISPUTES" && (
        <DisputesManager disputes={disputes} />
      )}

      {/* ======================================================== */}
      {/* 7. IMMUTABLE CAMPUS AUDIT LOG TRAIL                       */}
      {/* ======================================================== */}
      {activeTab === "AUDIT" && (
        <AuditLogViewer logs={logs} />
      )}
    </ShadcnAdminLayout>
  );
}
