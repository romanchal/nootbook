"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  PanelLeft,
  ExternalLink,
  ChevronDown,
  LogOut,
  X,
} from "lucide-react";
import { signOut } from "@/features/auth/actions";
import { isMarketplaceWalletEnabled } from "@/lib/features";

export interface AdminTabItem {
  id: string;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
  badgeColor?: "default" | "destructive" | "warning" | "info";
  group: "CAMPUS" | "GOVERNANCE" | "SYSTEM";
}

interface ShadcnAdminLayoutProps {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    collegeName?: string | null;
    collegeCity?: string | null;
    roles?: { name: string }[];
  };
  type: "COLLEGE" | "SUPER";
  activeTab: string;
  onTabChange: (tabId: string) => void;
  tabs: AdminTabItem[];
  stats: {
    deptCount?: number;
    usersCount?: number;
    classAdminsCount?: number;
    openReportsCount?: number;
    openDisputesCount?: number;
    auditLogsCount?: number;
    collegesCount?: number;
  };
  children: React.ReactNode;
}

export function ShadcnAdminLayout({
  user,
  type,
  activeTab,
  onTabChange,
  tabs,
  stats,
  children,
}: ShadcnAdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [teamSwitcherOpen, setTeamSwitcherOpen] = useState(false);
  const [isSigningOut, startSignOut] = useTransition();
  const switcherRef = useRef<HTMLDivElement>(null);

  const isSuper = user.roles?.some((r) => r.name === "SUPER_ADMIN");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setSidebarOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setTeamSwitcherOpen(false);
        setMobileSidebarOpen(false);
      }
    };
    const handlePointerDown = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setTeamSwitcherOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  const campusTabs = tabs.filter((t) => t.group === "CAMPUS");
  const governanceTabs = tabs.filter((t) => t.group === "GOVERNANCE");
  const systemTabs = tabs.filter((t) => t.group === "SYSTEM");

  const initials = (user.name || user.email || "A")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const tabGroups = [
    { label: "Campus", items: campusTabs },
    { label: "Governance", items: governanceTabs },
    { label: "System", items: systemTabs },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="flex min-h-[100dvh] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Left Navigation Rail (Desktop) */}
      <aside
        className={`hidden md:flex flex-col shrink-0 border-r border-[var(--border-hairline)] bg-[var(--bg-canvas)] sticky top-0 h-[100dvh] transition-all duration-[var(--duration-normal)] ${
          sidebarOpen ? "w-60" : "w-[72px]"
        }`}
      >
        <div ref={switcherRef} className="relative border-b border-[var(--border-hairline)] p-3">
          <button
            type="button"
            onClick={() => setTeamSwitcherOpen(!teamSwitcherOpen)}
            aria-expanded={teamSwitcherOpen}
            className={`flex w-full items-center gap-2.5 rounded-[var(--radius-inner)] p-2 text-left transition-colors hover:bg-[var(--bg-elevated)] cursor-pointer ${
              sidebarOpen ? "justify-between" : "justify-center"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-inner)] bg-[var(--accent-primary)] text-[var(--accent-foreground)] font-display text-sm font-semibold">
                {type === "COLLEGE" ? "C" : "S"}
              </div>
              {sidebarOpen && (
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {type === "COLLEGE" ? "College admin" : "Super admin"}
                  </div>
                  <div className="truncate text-xs text-[var(--text-secondary)]">
                    {type === "COLLEGE" ? user.collegeCity || "PBCOE Nagpur" : "Platform console"}
                  </div>
                </div>
              )}
            </div>
            {sidebarOpen && (
              <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
            )}
          </button>

          {teamSwitcherOpen && (
            <div className="absolute left-2 right-2 top-full z-50 mt-2 rounded-[var(--radius-outer)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-2 shadow-[var(--shadow-elevated)]">
              <Link
                href="/admin/college"
                onClick={() => setTeamSwitcherOpen(false)}
                className={`block rounded-[var(--radius-inner)] px-3 py-2 text-sm transition-colors ${
                  type === "COLLEGE"
                    ? "bg-[var(--bg-surface-active)] font-semibold text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-active)] hover:text-[var(--text-primary)]"
                }`}
              >
                College admin
              </Link>
              {isSuper && (
                <Link
                  href="/admin/super"
                  onClick={() => setTeamSwitcherOpen(false)}
                  className={`mt-1 block rounded-[var(--radius-inner)] px-3 py-2 text-sm transition-colors ${
                    type === "SUPER"
                      ? "bg-[var(--bg-surface-active)] font-semibold text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-active)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Super admin
                </Link>
              )}
              <div className="my-1.5 border-t border-[var(--border-hairline)]" />
              <Link
                href="/library"
                onClick={() => setTeamSwitcherOpen(false)}
                className="block rounded-[var(--radius-inner)] px-3 py-1.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-active)] hover:text-[var(--text-primary)]"
              >
                Academic library
              </Link>
              {isMarketplaceWalletEnabled && (
                <Link
                  href="/tasks"
                  onClick={() => setTeamSwitcherOpen(false)}
                  className="block rounded-[var(--radius-inner)] px-3 py-1.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-active)] hover:text-[var(--text-primary)]"
                >
                  Task marketplace
                </Link>
              )}
            </div>
          )}
        </div>

        <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {tabGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              {sidebarOpen && (
                <p className="px-2.5 pb-1 text-xs font-medium text-[var(--text-muted)]">
                  {group.label}
                </p>
              )}
              {group.items.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange(tab.id)}
                    title={!sidebarOpen ? tab.label : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-[var(--radius-inner)] px-2.5 py-2 text-sm transition-colors cursor-pointer ${
                      isActive
                        ? "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-semibold text-[var(--text-primary)] shadow-[var(--shadow-surface)]"
                        : "border border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                    } ${!sidebarOpen ? "justify-center" : ""}`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {sidebarOpen && <span className="flex-1 text-left truncate">{tab.label}</span>}
                    {sidebarOpen && tab.badge !== undefined && tab.badge > 0 && (
                      <span className="text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-[var(--border-hairline)] p-3">
          <div className={`flex items-center gap-2.5 ${sidebarOpen ? "justify-between" : "justify-center"}`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-sunken)] text-xs font-semibold text-[var(--text-secondary)]">
                {initials}
              </div>
              {sidebarOpen && (
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                    {user.name || user.email || "Admin"}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {type === "COLLEGE" ? "College admin" : "Super admin"}
                  </p>
                </div>
              )}
            </div>
            {sidebarOpen && (
              <button
                type="button"
                onClick={() => startSignOut(() => { void signOut(); })}
                disabled={isSigningOut}
                title="Sign out"
                aria-label="Sign out"
                className="rounded-[var(--radius-inner)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-sunken)] hover:text-[var(--text-primary)] cursor-pointer disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 flex w-72 flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <span className="font-display text-lg font-semibold text-[var(--text-primary)]">
                {type === "COLLEGE" ? "College admin" : "Super admin"}
              </span>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileSidebarOpen(false)}
                className="rounded-[var(--radius-inner)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-sunken)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      onTabChange(tab.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-[var(--radius-inner)] px-3 py-2 text-sm ${
                      isActive
                        ? "bg-[var(--bg-surface-active)] font-semibold text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-active)]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      <span>{tab.label}</span>
                    </span>
                    {tab.badge !== undefined && tab.badge > 0 && (
                      <span className="text-xs font-semibold tabular-nums">{tab.badge}</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-3">
              <button
                type="button"
                onClick={() => startSignOut(() => { void signOut(); })}
                disabled={isSigningOut}
                className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] py-2 text-sm font-medium text-[var(--status-danger)] cursor-pointer disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
              className="hidden md:inline-flex items-center justify-center rounded-[var(--radius-inner)] p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              aria-label="Open mobile menu"
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden inline-flex items-center justify-center rounded-[var(--radius-inner)] p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
            >
              <PanelLeft className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
              <Link href="/dashboard" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                Workspace
              </Link>
              <span className="text-[var(--text-muted)]">/</span>
              <span className="font-semibold text-[var(--text-primary)]">
                {type === "COLLEGE" ? "College admin" : "Super admin"}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {isSuper && (
              <Link
                href={type === "COLLEGE" ? "/admin/super" : "/admin/college"}
                className="hidden sm:inline-flex items-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)]"
              >
                {type === "COLLEGE" ? "Switch to super admin" : "Switch to college admin"}
              </Link>
            )}

            <Link
              href="/library"
              className="btn-primary inline-flex items-center gap-1.5 rounded-[var(--radius-inner)] px-3.5 py-1.5 text-sm font-semibold hover:bg-[var(--accent-hover)]"
            >
              <span>View library</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[var(--container-max)] flex-1 flex-col gap-8 px-4 py-8 sm:px-8">
          {/* Unboxed Page Title */}
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              {type === "COLLEGE" ? "College administration" : "Platform governance"}
            </h1>
            <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
              {type === "COLLEGE"
                ? `${user.collegeName || "PBCOE Nagpur"}: manage branches, verify term papers, assign class admins, and resolve disputes.`
                : "Cross-college tenant provisioning, commission configuration, dispute escalation, and audit logs."}
            </p>
          </div>

          {/* Inline 4-Cell Hairline Metric Strip (from starter-preview.html) */}
          <div className="inline-metric-strip md:grid-cols-4">
            <div className="metric-cell">
              <span className="text-xs text-[var(--text-secondary)]">
                {type === "COLLEGE" ? "Branches" : "Colleges"}
              </span>
              <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                {type === "COLLEGE" ? (stats.deptCount ?? 0) : (stats.collegesCount ?? 0)}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">Active scope</span>
            </div>
            <div className="metric-cell">
              <span className="text-xs text-[var(--text-secondary)]">
                {type === "COLLEGE" ? "Campus users" : "Platform users"}
              </span>
              <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                {stats.usersCount ?? 0}
              </span>
              <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                {stats.classAdminsCount ?? 0} class admins
              </span>
            </div>
            <div className="metric-cell">
              <span className="text-xs text-[var(--text-secondary)]">Open reports</span>
              <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                {stats.openReportsCount ?? 0}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">Pending review</span>
            </div>
            <div className="metric-cell">
              <span className="text-xs text-[var(--text-secondary)]">Open disputes</span>
              <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                {stats.openDisputesCount ?? 0}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">Escrow holds</span>
            </div>
          </div>

          <section className="atelier-card p-6">{children}</section>
        </main>
      </div>
    </div>
  );
}
