"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  Users,
  AlertTriangle,
  Scale,
  History,
  Download,
} from "lucide-react";
import {
  ShadcnAdminLayout,
  type AdminTabItem,
} from "@/components/admin/shadcn-admin-layout";
import { AuditLogViewer } from "./audit-log-viewer";
import { ReportsList } from "./reports-list";
import { UsersManager } from "./users-manager";
import { DisputesManager } from "@/features/disputes/disputes-manager";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ComponentProps } from "react";

export interface AdminPaperRow {
  id: string;
  title: string;
  subjectName: string;
  subjectCode: string | null;
  deptCode: string;
  yearNumber: number;
  semNumber: number;
  stageLabel: string;
  type: string;
  uploadedBy: string;
  createdAt: string;
}

interface CollegeAdminTabsProps {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    collegeName?: string | null;
    collegeCity?: string | null;
    collegeSlug?: string | null;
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
  papers?: AdminPaperRow[];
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
  papers = [],
}: CollegeAdminTabsProps) {
  const [activeTab, setActiveTab] = useState("OVERVIEW");
  const [paperDeptFilter, setPaperDeptFilter] = useState("");
  const [paperYearFilter, setPaperYearFilter] = useState("");
  const [paperSemFilter, setPaperSemFilter] = useState("");
  const [paperStageFilter, setPaperStageFilter] = useState("");

  const openReportsCount = reports.filter((r) => r.status === "OPEN").length;
  const openDisputesCount = disputes.filter((d) => d.status === "OPEN").length;
  const classAdminsCount = users.filter((u) =>
    u.roles.some((r) => r.name === "CLASS_ADMIN"),
  ).length;

  const depts = departments.length > 0 ? departments : DEPT_FALLBACK;

  const filteredPapers = useMemo(() => {
    return papers.filter((p) => {
      if (paperDeptFilter && p.deptCode !== paperDeptFilter) return false;
      if (paperYearFilter && String(p.yearNumber) !== paperYearFilter) return false;
      if (paperSemFilter && String(p.semNumber) !== paperSemFilter) return false;
      if (paperStageFilter && p.stageLabel !== paperStageFilter) return false;
      return true;
    });
  }, [papers, paperDeptFilter, paperYearFilter, paperSemFilter, paperStageFilter]);

  const distinctYears = useMemo(
    () => Array.from(new Set(papers.map((p) => p.yearNumber))).sort((a, b) => a - b),
    [papers],
  );
  const distinctStages = useMemo(
    () => Array.from(new Set(papers.map((p) => p.stageLabel))),
    [papers],
  );

  const tabs: AdminTabItem[] = [
    { id: "OVERVIEW", label: "Overview", icon: LayoutDashboard, group: "CAMPUS" },
    { id: "BRANCHES", label: "Branches", icon: GraduationCap, badge: depts.length, group: "CAMPUS" },
    { id: "PAPERS", label: "Papers", icon: BookOpen, badge: papers.length, group: "CAMPUS" },
    { id: "USERS", label: "Users and admins", icon: Users, badge: users.length, group: "GOVERNANCE" },
    { id: "REPORTS", label: "Reports", icon: AlertTriangle, badge: openReportsCount, group: "GOVERNANCE" },
    { id: "DISPUTES", label: "Disputes", icon: Scale, badge: openDisputesCount, group: "GOVERNANCE" },
    { id: "AUDIT", label: "Audit log", icon: History, badge: logs.length, group: "SYSTEM" },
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
      {activeTab === "OVERVIEW" && (
        <div className="space-y-8">
          <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Campus overview
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {user.collegeName || "Priyadarshini Bhagwati College of Engineering, Nagpur"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("USERS")}
                className="btn-primary rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                Assign class admin
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("PAPERS")}
                className="rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)] cursor-pointer"
              >
                Inspect papers
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_1fr]">
            {/* Left Column: Branches + Exam Papers (borderless rows with hairline dividers) */}
            <div className="space-y-8">
              <div>
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    Engineering branches
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("BRANCHES")}
                    className="text-sm font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                  >
                    View all
                  </button>
                </div>
                <div className="divide-y divide-[var(--border-subtle)]">
                  {depts.slice(0, 6).map((dept) => (
                    <div key={dept.code} className="flex items-center justify-between py-3 text-sm">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs font-semibold text-[var(--text-secondary)] w-12 shrink-0">
                          {dept.code}
                        </span>
                        <span className="font-medium text-[var(--text-primary)] truncate">
                          {dept.name}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-medium shrink-0 ${
                          dept.active
                            ? "text-[var(--status-success)]"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        {dept.active ? "Active" : "In review"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    Recent academic papers
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("PAPERS")}
                    className="text-sm font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                  >
                    Manage all ({papers.length})
                  </button>
                </div>
                <div className="divide-y divide-[var(--border-subtle)]">
                  {papers.slice(0, 4).map((paper) => (
                    <div key={paper.id} className="flex items-center justify-between py-3 text-sm">
                      <div>
                        <div className="font-semibold text-[var(--text-primary)]">
                          {paper.subjectName}
                        </div>
                        <div className="text-xs text-[var(--text-secondary)] tabular-nums">
                          <span className="font-mono">{paper.deptCode}</span> · {paper.stageLabel}
                        </div>
                      </div>
                      <div className="text-right text-xs tabular-nums text-[var(--text-secondary)] shrink-0">
                        <div className="font-semibold text-[var(--text-primary)]">
                          {paper.type}
                        </div>
                        <div>Year {paper.yearNumber} · Sem {paper.semNumber}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Recent Audit Activity */}
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <h3 className="text-base font-semibold text-[var(--text-primary)]">
                    Recent audit activity
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("AUDIT")}
                    className="text-sm font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                  >
                    Full log
                  </button>
                </div>
                <div className="pt-3">
                  <AuditLogViewer logs={logs.slice(0, 5)} />
                </div>
              </div>

              <div className="border-t border-[var(--border-hairline)] pt-4 flex items-center justify-between text-sm">
                <span className="text-[var(--text-secondary)] tabular-nums">
                  Open disputes: <strong className="text-[var(--text-primary)]">{openDisputesCount}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab("DISPUTES")}
                  className="font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  Resolve disputes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "BRANCHES" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Engineering branches
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Branch visibility, semester curricula, and question paper archives
              </p>
            </div>
            <Link
              href="/library/ai"
              className="btn-primary rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold hover:bg-[var(--accent-hover)]"
            >
              Explore AI library
            </Link>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-[var(--border-hairline)] bg-[var(--bg-sunken)]">
                  <TableHead className="text-xs font-semibold text-[var(--text-secondary)]">Code</TableHead>
                  <TableHead className="text-xs font-semibold text-[var(--text-secondary)]">Branch name</TableHead>
                  <TableHead className="text-xs font-semibold text-[var(--text-secondary)]">Semesters</TableHead>
                  <TableHead className="text-xs font-semibold text-[var(--text-secondary)]">Status</TableHead>
                  <TableHead className="text-right text-xs font-semibold text-[var(--text-secondary)]">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {depts.map((dept) => (
                  <TableRow key={dept.code} className="border-b border-[var(--border-subtle)]">
                    <TableCell className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                      {dept.code}
                    </TableCell>
                    <TableCell className="font-medium text-[var(--text-primary)]">
                      {dept.name}
                    </TableCell>
                    <TableCell className="text-[var(--text-secondary)] tabular-nums">
                      {dept.semesters ?? 8} semesters
                    </TableCell>
                    <TableCell>
                      <span
                        className={`rounded-[var(--radius-badge)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] px-2.5 py-0.5 text-xs font-medium ${
                          dept.active
                            ? "text-[var(--status-success)]"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        {dept.active ? "Active" : "In review"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {dept.active ? (
                        <Link
                          href={`/library/${dept.slug || dept.code.toLowerCase()}`}
                          className="text-sm font-medium text-[var(--accent-primary)] hover:underline"
                        >
                          Open library
                        </Link>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">Pending</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {activeTab === "PAPERS" && (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Academic papers ({filteredPapers.length})
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {user.collegeName || "College repository"} · Filterable by department, year, semester, and stage
              </p>
            </div>
            <a
              href="/papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex items-center gap-1.5 rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold hover:bg-[var(--accent-hover)]"
            >
              <Download className="h-4 w-4" />
              <span>Download consolidated PDF</span>
            </a>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <select
              value={paperDeptFilter}
              onChange={(e) => setPaperDeptFilter(e.target.value)}
              aria-label="Filter by department"
              className="h-9 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            >
              <option value="">All departments</option>
              {depts.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>

            <select
              value={paperYearFilter}
              onChange={(e) => setPaperYearFilter(e.target.value)}
              aria-label="Filter by year"
              className="h-9 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            >
              <option value="">All years</option>
              {distinctYears.map((y) => (
                <option key={y} value={String(y)}>
                  Year {y}
                </option>
              ))}
            </select>

            <select
              value={paperSemFilter}
              onChange={(e) => setPaperSemFilter(e.target.value)}
              aria-label="Filter by semester"
              className="h-9 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            >
              <option value="">All semesters</option>
              <option value="1">Semester 1</option>
              <option value="2">Semester 2</option>
            </select>

            <select
              value={paperStageFilter}
              onChange={(e) => setPaperStageFilter(e.target.value)}
              aria-label="Filter by stage"
              className="h-9 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            >
              <option value="">All stages</option>
              {distinctStages.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-[var(--border-hairline)] bg-[var(--bg-sunken)]">
                  <TableHead className="text-xs font-semibold text-[var(--text-secondary)]">Subject</TableHead>
                  <TableHead className="text-xs font-semibold text-[var(--text-secondary)]">Year</TableHead>
                  <TableHead className="text-xs font-semibold text-[var(--text-secondary)]">Semester</TableHead>
                  <TableHead className="text-xs font-semibold text-[var(--text-secondary)]">Stage</TableHead>
                  <TableHead className="text-xs font-semibold text-[var(--text-secondary)]">Type</TableHead>
                  <TableHead className="text-xs font-semibold text-[var(--text-secondary)]">Uploaded by</TableHead>
                  <TableHead className="text-xs font-semibold text-[var(--text-secondary)]">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPapers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-6 text-sm text-[var(--text-secondary)]">
                      No papers match the selected filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPapers.map((p) => (
                    <TableRow key={p.id} className="border-b border-[var(--border-subtle)]">
                      <TableCell className="font-medium text-[var(--text-primary)]">
                        <Link
                          href={`/c/${user.collegeSlug || "pbcoe"}/library/paper/${p.id}`}
                          className="hover:underline"
                        >
                          {p.subjectName}
                        </Link>
                        <span className="block text-xs text-[var(--text-secondary)]">
                          {p.deptCode}{p.subjectCode ? ` · ${p.subjectCode}` : ""}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-[var(--text-secondary)] tabular-nums">
                        Year {p.yearNumber}
                      </TableCell>
                      <TableCell className="text-sm text-[var(--text-secondary)] tabular-nums">
                        Sem {p.semNumber}
                      </TableCell>
                      <TableCell className="text-sm text-[var(--text-secondary)]">
                        {p.stageLabel}
                      </TableCell>
                      <TableCell>
                        <span className="rounded-[var(--radius-badge)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-primary)]">
                          {p.type}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-[var(--text-secondary)]">
                        {p.uploadedBy}
                      </TableCell>
                      <TableCell className="text-xs text-[var(--text-secondary)] tabular-nums">
                        {new Date(p.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {activeTab === "USERS" && <UsersManager users={users} isSuperAdmin={false} />}
      {activeTab === "REPORTS" && <ReportsList reports={reports} />}
      {activeTab === "DISPUTES" && <DisputesManager disputes={disputes} />}
      {activeTab === "AUDIT" && <AuditLogViewer logs={logs} />}
    </ShadcnAdminLayout>
  );
}
