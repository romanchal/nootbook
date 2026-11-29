"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  AlertTriangle,
  Scale,
  History,
  Building2,
  Coins,
  PanelLeft,
  Search,
  ExternalLink,
  ChevronDown,
  LogOut,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  Sparkles,
  Command,
  X,
} from "lucide-react";
import { signOut } from "@/features/auth/actions";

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
  const [searchQuery, setSearchQuery] = useState("");

  const isSuper = user.roles?.some((r) => r.name === "SUPER_ADMIN");

  // Keyboard shortcut Ctrl+B / Cmd+B to toggle sidebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setSidebarOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Filter tabs if search is active
  const filteredTabs = searchQuery.trim()
    ? tabs.filter((t) => t.label.toLowerCase().includes(searchQuery.toLowerCase()))
    : tabs;

  const campusTabs = filteredTabs.filter((t) => t.group === "CAMPUS");
  const governanceTabs = filteredTabs.filter((t) => t.group === "GOVERNANCE");
  const systemTabs = filteredTabs.filter((t) => t.group === "SYSTEM");

  // User initials
  const initials = (user.name || user.email || "A")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen light-blue-cosmos-bg flex font-sans antialiased text-slate-100 relative overflow-x-hidden selection:bg-cyan-500/20 selection:text-cyan-300">
      {/* Background Cosmic Glow Lights (Light-Blue Template Signature) */}
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-blue-600/10 blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="fixed bottom-10 right-10 w-[500px] h-[500px] bg-cyan-500/10 blur-[130px] rounded-full pointer-events-none -z-10" />

      {/* ============================================================ */}
      {/* 1. DESKTOP 3D GLOSSY SIDEBAR                                 */}
      {/* ============================================================ */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 hidden md:flex flex-col glass-sidebar-3d transition-all duration-300 ${
          sidebarOpen ? "w-64" : "w-18"
        }`}
      >
        {/* Team / Campus Switcher Header */}
        <div className="relative p-3 border-b border-white/10">
          <button
            onClick={() => setTeamSwitcherOpen(!teamSwitcherOpen)}
            className={`w-full flex items-center justify-between gap-2.5 rounded-2xl p-2 text-left hover:bg-white/5 border border-transparent hover:border-white/10 transition-all cursor-pointer ${
              !sidebarOpen ? "justify-center p-1.5" : ""
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white font-bold shadow-lg relative overflow-hidden ${
                  type === "COLLEGE"
                    ? "bg-gradient-to-tr from-blue-700 via-blue-600 to-cyan-500 shadow-blue-500/30 border border-cyan-400/30"
                    : "bg-gradient-to-tr from-indigo-700 via-purple-600 to-pink-500 shadow-purple-500/30 border border-purple-400/30"
                }`}
              >
                <div className="absolute inset-x-0 top-0 h-1/2 bg-white/20 pointer-events-none" />
                <span className="text-lg">{type === "COLLEGE" ? "🏛️" : "👑"}</span>
              </div>
              {sidebarOpen && (
                <div className="min-w-0 flex-1">
                  <div className="font-heading text-xs font-extrabold text-white truncate tracking-wide flex items-center gap-1.5">
                    <span>{type === "COLLEGE" ? "PBCOE AUTONOMOUS" : "NOOTBOOK SUPER"}</span>
                  </div>
                  <div className="text-[10px] text-cyan-300/80 font-medium truncate">
                    {type === "COLLEGE" ? "Nagpur Engineering" : "Global Platform Console"}
                  </div>
                </div>
              )}
            </div>
            {sidebarOpen && <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />}
          </button>

          {/* Team Switcher Dropdown (Glossy Panel) */}
          {teamSwitcherOpen && (
            <div className="absolute top-full left-2 right-2 mt-2 z-50 rounded-2xl glass-widget-3d p-2 shadow-2xl animate-in fade-in zoom-in-95">
              <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-400/80 px-2 py-1">
                Admin Workspaces
              </div>
              <Link
                href="/admin/college"
                onClick={() => setTeamSwitcherOpen(false)}
                className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-bold transition-all ${
                  type === "COLLEGE"
                    ? "bg-blue-600/30 text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_rgba(0,210,255,0.2)]"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="text-base">🏛️</span>
                <div>
                  <div>PBCOE College Admin</div>
                  <div className="text-[10px] font-normal text-slate-400">Autonomous campus branches</div>
                </div>
              </Link>
              {isSuper && (
                <Link
                  href="/admin/super"
                  onClick={() => setTeamSwitcherOpen(false)}
                  className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-bold transition-all mt-1 ${
                    type === "SUPER"
                      ? "bg-purple-600/30 text-purple-300 border border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.2)]"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="text-base">👑</span>
                  <div>
                    <div>Platform Super Admin</div>
                    <div className="text-[10px] font-normal text-slate-400">Global system &amp; ledger</div>
                  </div>
                </Link>
              )}
              <div className="my-1.5 border-t border-white/10" />
              <Link
                href="/library"
                onClick={() => setTeamSwitcherOpen(false)}
                className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-slate-400 hover:text-cyan-300 hover:bg-white/5 transition-colors"
              >
                <span>📚</span>
                <span>Open Student Library</span>
              </Link>
              <Link
                href="/tasks"
                onClick={() => setTeamSwitcherOpen(false)}
                className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-slate-400 hover:text-cyan-300 hover:bg-white/5 transition-colors"
              >
                <span>💼</span>
                <span>Open Task Marketplace</span>
              </Link>
            </div>
          )}
        </div>

        {/* Sidebar Nav Items */}
        <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-6">
          {/* Group 1: Campus Operations */}
          {campusTabs.length > 0 && (
            <div className="space-y-1">
              {sidebarOpen && (
                <div className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-cyan-400/80 mb-2">
                  Campus Operations
                </div>
              )}
              {campusTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    title={!sidebarOpen ? tab.label : undefined}
                    className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600/35 to-cyan-500/15 border-l-4 border-cyan-400 text-cyan-300 shadow-[0_0_18px_rgba(0,210,255,0.2)] font-bold backdrop-blur-xs"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    } ${!sidebarOpen ? "justify-center px-2" : ""}`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-cyan-400" : "text-slate-400"}`} />
                    {sidebarOpen && <span className="flex-1 text-left truncate">{tab.label}</span>}
                    {sidebarOpen && tab.badge !== undefined && tab.badge > 0 && (
                      <span className="rounded-full bg-blue-500/20 border border-blue-400/30 px-1.5 py-0.2 text-[10px] font-bold text-cyan-300 shadow-[0_0_8px_rgba(0,210,255,0.3)]">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Group 2: Governance & Community */}
          {governanceTabs.length > 0 && (
            <div className="space-y-1">
              {sidebarOpen && (
                <div className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-cyan-400/80 mb-2">
                  Governance &amp; Users
                </div>
              )}
              {governanceTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    title={!sidebarOpen ? tab.label : undefined}
                    className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600/35 to-cyan-500/15 border-l-4 border-cyan-400 text-cyan-300 shadow-[0_0_18px_rgba(0,210,255,0.2)] font-bold backdrop-blur-xs"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    } ${!sidebarOpen ? "justify-center px-2" : ""}`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-cyan-400" : "text-slate-400"}`} />
                    {sidebarOpen && <span className="flex-1 text-left truncate">{tab.label}</span>}
                    {sidebarOpen && tab.badge !== undefined && tab.badge > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold text-white shadow-sm ${
                          tab.badgeColor === "destructive"
                            ? "bg-rose-500/80 shadow-[0_0_8px_rgba(244,63,94,0.4)]"
                            : tab.badgeColor === "warning"
                            ? "bg-amber-500/80 shadow-[0_0_8px_rgba(245,158,11,0.4)]"
                            : "bg-blue-500/80 shadow-[0_0_8px_rgba(59,130,246,0.4)]"
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Group 3: System & Security */}
          {systemTabs.length > 0 && (
            <div className="space-y-1">
              {sidebarOpen && (
                <div className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-cyan-400/80 mb-2">
                  System &amp; Audit
                </div>
              )}
              {systemTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    title={!sidebarOpen ? tab.label : undefined}
                    className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600/35 to-cyan-500/15 border-l-4 border-cyan-400 text-cyan-300 shadow-[0_0_18px_rgba(0,210,255,0.2)] font-bold backdrop-blur-xs"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    } ${!sidebarOpen ? "justify-center px-2" : ""}`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-cyan-400" : "text-slate-400"}`} />
                    {sidebarOpen && <span className="flex-1 text-left truncate">{tab.label}</span>}
                    {sidebarOpen && tab.badge !== undefined && tab.badge > 0 && (
                      <span className="rounded-full bg-white/10 px-1.5 py-0.2 text-[10px] font-bold text-slate-300">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar Footer: User Card (Glossy finish) */}
        <div className="p-3 border-t border-white/10">
          <div
            className={`flex items-center gap-2.5 rounded-2xl p-2.5 bg-white/5 border border-white/10 shadow-lg relative overflow-hidden ${
              !sidebarOpen ? "justify-center p-1.5" : ""
            }`}
          >
            <div className="absolute inset-x-0 top-0 h-1/2 bg-white/5 pointer-events-none" />
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 font-bold text-white text-xs shadow-md">
              {initials}
              <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#0b0d20] animate-pulse" />
            </div>
            {sidebarOpen && (
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-white truncate">
                  {user.name || user.email || "Admin"}
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="glow-badge-cyan px-1.5 py-0 text-[9px] font-extrabold rounded-md uppercase">
                    {type === "COLLEGE" ? "COLLEGE_ADMIN" : "SUPER_ADMIN"}
                  </span>
                </div>
              </div>
            )}
            {sidebarOpen && (
              <form action={signOut}>
                <button
                  type="submit"
                  title="Sign out"
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300 transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </aside>

      {/* ============================================================ */}
      {/* 2. MOBILE 3D GLOSSY DRAWER SIDEBAR                           */}
      {/* ============================================================ */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative flex flex-col w-72 glass-sidebar-3d p-4 shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2 font-heading font-extrabold text-sm text-white">
                <span>{type === "COLLEGE" ? "🏛️" : "👑"}</span>
                <span>{type === "COLLEGE" ? "PBCOE College Admin" : "Super Admin"}</span>
              </div>
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      onTabChange(tab.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600/40 to-cyan-500/20 text-cyan-300 font-bold border-l-4 border-cyan-400"
                        : "text-slate-400 hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      <span>{tab.label}</span>
                    </div>
                    {tab.badge !== undefined && tab.badge > 0 && (
                      <span className="rounded-full bg-cyan-500/20 px-1.5 py-0.2 text-[10px] font-bold text-cyan-300">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-white/10">
              <form action={signOut}>
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-rose-500/20 border border-rose-500/30 py-2.5 text-xs font-bold text-rose-300"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 3. MAIN 3D GLOSSY CONTENT CANVAS                             */}
      {/* ============================================================ */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          sidebarOpen ? "md:pl-64" : "md:pl-18"
        }`}
      >
        {/* Top 3D Glass Header Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between glass-header-3d px-4 sm:px-6">
          <div className="flex items-center gap-3">
            {/* Desktop Sidebar Toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title="Toggle sidebar (Ctrl+B)"
              className="hidden md:inline-flex items-center justify-center rounded-xl p-2 text-slate-400 hover:text-cyan-300 hover:bg-white/5 transition-all cursor-pointer"
            >
              <PanelLeft className="h-4 w-4" />
            </button>

            {/* Mobile Sidebar Toggle */}
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden inline-flex items-center justify-center rounded-xl p-2 text-slate-400 hover:bg-white/5"
            >
              <PanelLeft className="h-5 w-5" />
            </button>

            <div className="h-5 w-px bg-white/10 hidden md:block" />

            {/* Breadcrumb Trail */}
            <nav className="flex items-center gap-2 text-xs text-slate-400">
              <Link href="/dashboard" className="hover:text-cyan-300 transition-colors">
                Dashboard
              </Link>
              <span className="text-cyan-400">&gt;</span>
              <span className="font-semibold text-white">
                {type === "COLLEGE" ? "College Admin (PBCOE)" : "Platform Super Admin"}
              </span>
            </nav>
          </div>

          {/* Header Right Actions */}
          <div className="flex items-center gap-3">
            {/* Quick Switcher Button between College & Super Admin */}
            {isSuper && (
              <Link
                href={type === "COLLEGE" ? "/admin/super" : "/admin/college"}
                className={`hidden sm:inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all shadow-sm ${
                  type === "COLLEGE"
                    ? "border border-purple-500/40 bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 shadow-[0_0_12px_rgba(168,85,247,0.2)]"
                    : "border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 shadow-[0_0_12px_rgba(0,210,255,0.2)]"
                }`}
              >
                <span>{type === "COLLEGE" ? "👑" : "🏛️"}</span>
                <span>{type === "COLLEGE" ? "Open Super Admin" : "Open College Admin"}</span>
              </Link>
            )}

            <Link
              href="/library"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <span>View Library</span>
              <ExternalLink className="h-3 w-3 text-cyan-400" />
            </Link>
          </div>
        </header>

        {/* Main Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* Header Hero Area in 3D Glass Widget */}
          <div className="glass-widget-3d p-6 relative">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={`rounded-lg px-2.5 py-0.5 text-xs font-bold text-white shadow-md ${
                      type === "COLLEGE"
                        ? "bg-gradient-to-r from-blue-600 to-cyan-500 shadow-cyan-500/25"
                        : "bg-gradient-to-r from-indigo-600 to-purple-500 shadow-purple-500/25"
                    }`}
                  >
                    {type === "COLLEGE" ? "🏛️ PBCOE Autonomous Space" : "👑 Global System Control"}
                  </span>
                  <span className="text-xs text-slate-400">{user.collegeName}</span>
                </div>
                <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {type === "COLLEGE"
                    ? "College Administration Console"
                    : "Nootbook Super Console"}
                </h1>
                <p className="text-xs sm:text-sm text-slate-300/90 mt-1 max-w-2xl leading-relaxed">
                  {type === "COLLEGE"
                    ? "Manage 8 engineering branches (AI active), verify Semester 3 exam papers with Bloom's criteria, appoint class admins, and resolve escrow disputes."
                    : "Platform governance: cross-college multi-tenancy, dispute escalation, platform commission parameters, and immutable security audit trails."}
                </p>
              </div>
            </div>
          </div>

          {/* 4 Signature 3D Glossy KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Departments */}
            <div className="glass-widget-3d glass-widget-interactive p-5">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-300/80">
                  Engineering Branches
                </span>
                <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-400/20 text-cyan-400">
                  <GraduationCap className="h-4 w-4" />
                </div>
              </div>
              <div className="font-heading text-3xl font-extrabold text-white mt-1">
                {stats.deptCount ?? 8}
              </div>
              <p className="text-[11px] text-emerald-400 font-semibold mt-2 flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" />
                <span>AI Branch Active · 7 in Review</span>
              </p>
            </div>

            {/* Card 2: Students & Class Admins */}
            <div className="glass-widget-3d glass-widget-interactive p-5">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-300/80">
                  {type === "COLLEGE" ? "Campus Students" : "Platform Users"}
                </span>
                <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-400/20 text-blue-400">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <div className="font-heading text-3xl font-extrabold text-white mt-1">
                {stats.usersCount ?? 0}
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                {stats.classAdminsCount ?? 0} Class Admins assigned
              </p>
            </div>

            {/* Card 3: Reports & Flags */}
            <div className="glass-widget-3d glass-widget-interactive p-5">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-300/80">
                  Open Reports
                </span>
                <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-400/20 text-rose-400">
                  <AlertTriangle className="h-4 w-4" />
                </div>
              </div>
              <div className="font-heading text-3xl font-extrabold text-white mt-1">
                {stats.openReportsCount ?? 0}
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Awaiting faculty review
              </p>
            </div>

            {/* Card 4: Disputes in Escrow */}
            <div className="glass-widget-3d glass-widget-interactive p-5">
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300/80">
                  Task Disputes
                </span>
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-400/20 text-amber-400">
                  <Scale className="h-4 w-4" />
                </div>
              </div>
              <div className="font-heading text-3xl font-extrabold text-white mt-1">
                {stats.openDisputesCount ?? 0}
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Locked in double-entry escrow
              </p>
            </div>
          </div>

          {/* Main Tab Content inside 3D Glass Widget */}
          <div className="glass-widget-3d p-6 relative">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
