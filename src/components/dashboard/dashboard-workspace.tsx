"use client";

import { useState, useEffect, useMemo, useTransition } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  BookOpen,
  Briefcase,
  ClipboardList,
  Wallet,
  Bookmark,
  Zap,
  ShieldCheck,
  Building2,
  Shield,
  Search,
  Plus,
  LogOut,
  X,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { signOut } from "@/features/auth/actions";
import { isMarketplaceWalletEnabled } from "@/lib/features";

export interface DashboardActivityItem {
  id: string;
  text: string;
  timestamp: string;
  href?: string;
}

export interface DashboardTableItem {
  id: string;
  kind: "LIBRARY" | "TASK";
  title: string;
  scope: string;
  metric: string;
  status: string;
  statusTone: "success" | "active" | "muted";
  updated: string;
  description: string;
  href: string;
  details: Array<{ key: string; value: string }>;
}

interface DashboardWorkspaceProps {
  user: {
    id: string;
    name: string;
    firstName: string;
    email?: string | null;
    collegeName: string;
    collegeCity: string;
    canEarner: boolean;
    canClassAdmin: boolean;
    canCollegeAdmin: boolean;
    canSuperAdmin: boolean;
  };
  metrics: {
    availableBalance: string;
    pendingEscrow: string;
    myTasksCount: number;
    bookmarksCount: number;
    verifiedResourcesCount: number;
    activeBranchesCount?: number;
  };
  activities: DashboardActivityItem[];
  items: DashboardTableItem[];
}

export function DashboardWorkspace({
  user,
  metrics,
  activities,
  items,
}: DashboardWorkspaceProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<"ALL" | "LIBRARY" | "TASK">("ALL");
  const [inspectedItem, setInspectedItem] = useState<DashboardTableItem | null>(null);
  const [isSigningOut, startSignOut] = useTransition();

  useEffect(() => {
    if (!inspectedItem) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectedItem(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inspectedItem]);

  const initials = (user.name || user.email || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navItems = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard, active: true },
    { href: "/library", label: "Academic library", icon: BookOpen, active: false },
    ...(isMarketplaceWalletEnabled
      ? [
          { href: "/tasks", label: "Marketplace", icon: Briefcase, active: false },
          { href: "/tasks/my", label: "My tasks", icon: ClipboardList, active: false },
          { href: "/wallet", label: "Wallet & ledger", icon: Wallet, active: false },
          { href: "/library/bookmarks", label: "Bookmarks", icon: Bookmark, active: false },
          ...(user.canEarner
            ? [{ href: "/earner", label: "Earner", icon: Zap, active: false }]
            : []),
        ]
      : [
          { href: "/library/paper/res-pbcoe-ds-term1", label: "Paper studio", icon: Sparkles, active: false },
          { href: "/library/search", label: "Search papers", icon: Search, active: false },
          { href: "/library/upload", label: "Upload paper", icon: Plus, active: false },
          { href: "/library/bookmarks", label: "Bookmarks", icon: Bookmark, active: false },
        ]),
    // Admin and superadmin links are hidden from regular student/user views.
  ];

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (kindFilter !== "ALL" && item.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.scope.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q)
      );
    });
  }, [items, kindFilter, searchQuery]);

  return (
    <div className="flex min-h-[100dvh] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Left Navigation Sidebar Rail (Desktop, from starter-preview.html) */}
      <aside
        aria-label="Workspace navigation"
        className="hidden md:flex w-60 min-w-60 flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-canvas)] sticky top-0 h-[100dvh] px-4 py-6 gap-6"
      >
        <Link href="/" className="flex items-center gap-3 px-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-inner)] bg-[var(--accent-primary)] text-[var(--accent-foreground)] font-display text-sm font-semibold">
            N
          </div>
          <span className="font-display text-lg font-semibold tracking-tight text-[var(--text-primary)]">
            Nootbook
          </span>
        </Link>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-[var(--radius-inner)] px-3 py-2 text-sm transition-colors ${
                  item.active
                    ? "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-semibold text-[var(--text-primary)] shadow-[var(--shadow-surface)]"
                    : "border border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] px-2 pt-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-sunken)] text-xs font-semibold text-[var(--text-secondary)]">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                {user.name}
              </p>
              <p className="truncate text-xs text-[var(--text-secondary)]">
                {user.collegeCity}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => startSignOut(() => { void signOut(); })}
            disabled={isSigningOut}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-[var(--radius-inner)] p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[var(--border-hairline)] bg-[var(--bg-glass)] px-4 backdrop-blur-[var(--surface-blur)] sm:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
            <Link href="/" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              Nootbook
            </Link>
            <span className="text-[var(--text-muted)]">/</span>
            <span className="font-semibold text-[var(--text-primary)] truncate">
              Overview
            </span>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 min-w-[240px] focus-within:border-[var(--border-focus)]">
              <Search className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isMarketplaceWalletEnabled
                      ? "Filter resources or tasks..."
                      : "Filter library resources..."
                  }
                  aria-label={
                    isMarketplaceWalletEnabled
                      ? "Filter resources or tasks"
                      : "Filter library resources"
                  }
                  className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
            </div>

            <Link
              href={isMarketplaceWalletEnabled ? "/tasks/new" : "/library/upload"}
              className="btn-primary inline-flex items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)] shrink-0"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>{isMarketplaceWalletEnabled ? "Post task" : "Upload paper"}</span>
            </Link>
          </div>
        </header>

        {/* Content Body Container */}
        <main className="mx-auto flex w-full max-w-[var(--container-max)] flex-1 flex-col gap-8 px-4 py-8 pb-24 sm:px-8 md:pb-12">
          {/* Asymmetric 2-Column Overview Row (1.7fr : 1.3fr, from starter-preview.html) */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.7fr_1.3fr]">
            {/* Primary Overview Card */}
            <article className="atelier-card flex flex-col justify-between gap-6 p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="space-y-1">
                  <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
                    Welcome back, {user.firstName}
                  </h1>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {user.collegeName} · {user.collegeCity}
                  </p>
                </div>

                <Link
                  href="/library"
                  className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent-primary)] hover:underline shrink-0"
                >
                  <span>Open library</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              {/* 3-Column Hairline Metric Strip (No Box-in-a-Box) */}
              {isMarketplaceWalletEnabled ? (
                <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <Link
                    href="/wallet"
                    className="flex flex-col gap-1 py-4 transition-colors hover:bg-[var(--bg-surface-active)] sm:pr-4"
                  >
                    <span className="text-xs text-[var(--text-secondary)]">Available balance</span>
                    <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                      {metrics.availableBalance}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">Double-entry wallet</span>
                  </Link>

                  <Link
                    href="/tasks/my"
                    className="flex flex-col gap-1 py-4 transition-colors hover:bg-[var(--bg-surface-active)] sm:px-4"
                  >
                    <span className="text-xs text-[var(--text-secondary)]">Pending escrow</span>
                    <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                      {metrics.pendingEscrow}
                    </span>
                    <span className="text-xs tabular-nums text-[var(--text-secondary)]">
                      {metrics.myTasksCount} posted {metrics.myTasksCount === 1 ? "task" : "tasks"}
                    </span>
                  </Link>

                  <Link
                    href="/library/bookmarks"
                    className="flex flex-col gap-1 py-4 transition-colors hover:bg-[var(--bg-surface-active)] sm:pl-4"
                  >
                    <span className="text-xs text-[var(--text-secondary)]">Saved bookmarks</span>
                    <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                      {metrics.bookmarksCount}
                    </span>
                    <span className="text-xs tabular-nums text-[var(--text-secondary)]">
                      {metrics.verifiedResourcesCount} verified papers
                    </span>
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <Link
                    href="/library"
                    className="flex flex-col gap-1 py-4 transition-colors hover:bg-[var(--bg-surface-active)] sm:pr-4"
                  >
                    <span className="text-xs text-[var(--text-secondary)]">Verified papers</span>
                    <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                      {metrics.verifiedResourcesCount}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">Approved archive</span>
                  </Link>

                  <Link
                    href="/library/bookmarks"
                    className="flex flex-col gap-1 py-4 transition-colors hover:bg-[var(--bg-surface-active)] sm:px-4"
                  >
                    <span className="text-xs text-[var(--text-secondary)]">Saved bookmarks</span>
                    <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                      {metrics.bookmarksCount}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">Personal study list</span>
                  </Link>

                  <Link
                    href="/library"
                    className="flex flex-col gap-1 py-4 transition-colors hover:bg-[var(--bg-surface-active)] sm:pl-4"
                  >
                    <span className="text-xs text-[var(--text-secondary)]">Active branches</span>
                    <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                      {metrics.activeBranchesCount ?? 1}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">Department syllabi</span>
                  </Link>
                </div>
              )}

              {/* Quick Workspace Links */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <Link
                  href="/library/search"
                  className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors"
                >
                  Search papers
                </Link>
                <Link
                  href="/library/upload"
                  className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors"
                >
                  Upload resource
                </Link>
                {isMarketplaceWalletEnabled ? (
                  <>
                    <Link
                      href="/tasks"
                      className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors"
                    >
                      Browse marketplace
                    </Link>
                    <Link
                      href="/wallet"
                      className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors"
                    >
                      Ledger history
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/library/paper/res-pbcoe-ds-term1"
                      className="font-medium text-[var(--accent-primary)] hover:underline transition-colors"
                    >
                      Open paper studio
                    </Link>
                    <Link
                      href="/library/bookmarks"
                      className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors"
                    >
                      Saved bookmarks
                    </Link>
                  </>
                )}
              </div>
            </article>

            {/* Right Column: Recent Activity Feed */}
            <article className="atelier-card flex flex-col gap-4 p-6">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  Recent activity
                </h2>
                <Link
                  href={isMarketplaceWalletEnabled ? "/wallet" : "/library"}
                  className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                >
                  View all
                </Link>
              </div>

              {activities.length === 0 ? (
                <div className="flex flex-1 flex-col items-start justify-center gap-2 py-6 text-sm text-[var(--text-secondary)]">
                  <p>No recent workspace activity recorded yet.</p>
                  <Link
                    href="/library"
                    className="font-medium text-[var(--accent-primary)] hover:underline"
                  >
                    Explore campus library
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-[var(--border-subtle)]">
                  {activities.map((act) => (
                    <div
                      key={act.id}
                      className="border-l-2 border-[var(--border-subtle)] py-2.5 pl-3 transition-colors hover:border-l-[var(--accent-primary)]"
                    >
                      {act.href ? (
                        <Link
                          href={act.href}
                          className="block text-sm text-[var(--text-primary)] hover:underline"
                        >
                          {act.text}
                        </Link>
                      ) : (
                        <p className="text-sm text-[var(--text-primary)]">{act.text}</p>
                      )}
                      <p className="mt-0.5 text-xs tabular-nums text-[var(--text-secondary)]">
                        {act.timestamp}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </section>

          {/* Scannable Data Table Section */}
          <section className="atelier-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-6 py-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {isMarketplaceWalletEnabled
                    ? "Campus resources and tasks"
                    : "Campus library resources"}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Select a row to inspect details or jump directly to the record
                </p>
              </div>

              {isMarketplaceWalletEnabled && (
                <div className="flex items-center gap-1.5 text-xs">
                  {(
                    [
                      { id: "ALL", label: "All" },
                      { id: "LIBRARY", label: "Library" },
                      { id: "TASK", label: "Tasks" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setKindFilter(tab.id)}
                      className={`rounded-[var(--radius-inner)] px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                        kindFilter === tab.id
                          ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                          : "border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {filteredItems.length === 0 ? (
              <div className="p-10 text-center text-sm text-[var(--text-secondary)]">
                No campus items match the current filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-xs font-semibold text-[var(--text-secondary)]">
                      <th scope="col" className="px-6 py-3.5 whitespace-nowrap">
                        Item
                      </th>
                      <th scope="col" className="px-6 py-3.5 whitespace-nowrap">
                        Department / Scope
                      </th>
                      <th scope="col" className="px-6 py-3.5 whitespace-nowrap">
                        Metric
                      </th>
                      <th scope="col" className="px-6 py-3.5 whitespace-nowrap">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3.5 whitespace-nowrap">
                        Updated
                      </th>
                      <th scope="col" className="px-6 py-3.5 text-right whitespace-nowrap">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => setInspectedItem(row)}
                        className="border-b border-[var(--border-subtle)] last:border-b-0 transition-colors hover:bg-[var(--bg-surface-active)] cursor-pointer"
                      >
                        <td className="px-6 py-4 font-semibold text-[var(--text-primary)] whitespace-nowrap max-w-[280px] truncate">
                          {row.title}
                        </td>
                        <td className="px-6 py-4 text-[var(--text-secondary)] whitespace-nowrap">
                          {row.scope}
                        </td>
                        <td className="px-6 py-4 tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
                          {row.metric}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`text-sm font-semibold ${
                              row.statusTone === "success"
                                ? "text-[var(--status-success)]"
                                : row.statusTone === "active"
                                  ? "text-[var(--accent-primary)]"
                                  : "text-[var(--text-secondary)]"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
                          {row.updated}
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setInspectedItem(row);
                            }}
                            className="text-xs font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Fixed Mobile Bottom Dock (< 768px) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]"
      >
        {(isMarketplaceWalletEnabled
          ? [
              { href: "/dashboard", label: "Overview", icon: LayoutDashboard, active: true },
              { href: "/library", label: "Library", icon: BookOpen, active: false },
              { href: "/tasks/new", label: "Post", icon: Plus, active: false },
              { href: "/tasks/my", label: "Tasks", icon: ClipboardList, active: false },
              { href: "/wallet", label: "Wallet", icon: Wallet, active: false },
            ]
          : [
              { href: "/dashboard", label: "Overview", icon: LayoutDashboard, active: true },
              { href: "/library", label: "Library", icon: BookOpen, active: false },
              { href: "/library/upload", label: "Upload", icon: Plus, active: false },
              { href: "/library/search", label: "Search", icon: Search, active: false },
              { href: "/library/bookmarks", label: "Saved", icon: Bookmark, active: false },
            ]
        ).map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 px-2 text-xs ${
                item.active
                  ? "font-semibold text-[var(--accent-primary)]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Slide-Over Detail Inspector Panel (from starter-preview.html) */}
      {inspectedItem && (
        <>
          <div
            onClick={() => setInspectedItem(null)}
            className="fixed inset-0 z-40 bg-[var(--bg-canvas)]/60 backdrop-blur-[2px]"
          />
          <aside
            aria-label="Item inspector"
            className="fixed right-0 top-0 z-50 flex h-[100dvh] w-full max-w-[420px] flex-col gap-5 border-l border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-elevated)]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
              <div className="space-y-1 min-w-0">
                <p className="font-mono text-xs text-[var(--text-secondary)]">
                  {inspectedItem.kind === "LIBRARY" ? "Library resource" : "Campus task"}
                </p>
                <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {inspectedItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setInspectedItem(null)}
                aria-label="Close inspector"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4">
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {inspectedItem.description}
              </p>

              <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-hairline)]">
                {inspectedItem.details.map((detail) => (
                  <div key={detail.key} className="property-row">
                    <span className="text-[var(--text-secondary)]">{detail.key}</span>
                    <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                      {detail.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-4">
              <Link
                href={inspectedItem.href}
                className="btn-primary flex w-full items-center justify-center gap-2 rounded-[var(--radius-inner)] py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
              >
                <span>Open full view</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
