"use client";

import { useState, useEffect, useRef, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Briefcase,
  ClipboardList,
  Wallet,
  Bookmark,
  Search,
  Sparkles,
  Zap,
  ChevronDown,
  Plus,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { signOut } from "@/features/auth/actions";
import { isMarketplaceWalletEnabled } from "@/lib/features";

interface NavUserProps {
  id: string;
  name?: string | null;
  email?: string | null;
  collegeName?: string | null;
  collegeCity?: string | null;
  roles?: { name: string }[];
}

interface AppNavbarProps {
  user: NavUserProps;
}

export function AppNavbar({ user }: AppNavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [consolesOpen, setConsolesOpen] = useState(false);
  const [isSigningOut, startSignOut] = useTransition();
  const consolesRef = useRef<HTMLDivElement>(null);

  const roles = user.roles || [];
  const isEarner = roles.some(
    (r) => r.name === "EARNER" || r.name === "SUPER_ADMIN" || r.name === "COLLEGE_ADMIN",
  );
  // Admin and superadmin roles are hidden from regular user-facing navigation.
  const hasAdminConsole = false;
  const isCollegeAdmin = false;
  const isSuperAdmin = false;

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!consolesOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (consolesRef.current && !consolesRef.current.contains(e.target as Node)) {
        setConsolesOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConsolesOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [consolesOpen]);

  const handleSignOut = () => {
    startSignOut(() => {
      void signOut();
    });
  };

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/library", label: "Library", icon: BookOpen },
    ...(isMarketplaceWalletEnabled
      ? [
          { href: "/tasks", label: "Marketplace", icon: Briefcase },
          { href: "/tasks/my", label: "My tasks", icon: ClipboardList },
          { href: "/wallet", label: "Wallet", icon: Wallet },
          ...(isEarner ? [{ href: "/earner", label: "Earner", icon: Zap }] : []),
        ]
      : [
          { href: "/library/paper/res-pbcoe-ds-term1", label: "Studio", icon: Sparkles },
          { href: "/library/search", label: "Search", icon: Search },
          { href: "/library/bookmarks", label: "Bookmarks", icon: Bookmark },
        ]),
  ];

  const initials = (user.name || user.email || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isLinkActive = (href: string) =>
    pathname === href ||
    (href !== "/dashboard" &&
      pathname?.startsWith(href) &&
      (href !== "/tasks" || pathname === "/tasks") &&
      (href !== "/library" ||
        (!pathname.startsWith("/library/search") &&
          !pathname.startsWith("/library/bookmarks") &&
          !pathname.startsWith("/library/paper"))) &&
      (href !== "/library/paper/res-pbcoe-ds-term1" ||
        pathname.startsWith("/library/paper")));

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-glass)] backdrop-blur-[var(--surface-blur)]">
        <div className="mx-auto flex h-16 max-w-[var(--container-max)] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-inner)] bg-[var(--accent-primary)] text-[var(--accent-foreground)] font-display text-sm font-semibold">
              N
            </div>
            <div className="flex flex-col">
              <span className="font-display text-lg font-semibold tracking-tight text-[var(--text-primary)] leading-none">
                Nootbook
              </span>
              <span className="hidden sm:block text-xs text-[var(--text-secondary)] mt-0.5 leading-none whitespace-nowrap">
                {user.collegeCity ? `PBCOE ${user.collegeCity}` : "PBCOE Autonomous"}
              </span>
            </div>
          </Link>

          <nav aria-label="Workspace navigation" className="hidden lg:flex items-center gap-1 shrink-0">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-inner)] px-3 py-1.5 text-sm transition-colors ${
                    active
                      ? "border border-[var(--border-hairline)] bg-[var(--bg-elevated)] font-semibold text-[var(--text-primary)] shadow-[var(--shadow-surface)]"
                      : "border border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{link.label}</span>
                </Link>
              );
            })}

            {hasAdminConsole && (
              <div ref={consolesRef} className="relative">
                <button
                  type="button"
                  onClick={() => setConsolesOpen(!consolesOpen)}
                  aria-expanded={consolesOpen}
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-[var(--radius-inner)] px-3 py-1.5 text-sm transition-colors cursor-pointer ${
                    pathname?.startsWith("/admin")
                      ? "border border-[var(--border-hairline)] bg-[var(--bg-elevated)] font-semibold text-[var(--text-primary)] shadow-[var(--shadow-surface)]"
                      : "border border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span>Consoles</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-[var(--duration-fast)] ${
                      consolesOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {consolesOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-[var(--radius-outer)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1.5 shadow-[var(--shadow-elevated)]">
                    {isCollegeAdmin && (
                      <Link
                        href="/admin/college"
                        onClick={() => setConsolesOpen(false)}
                        className="block rounded-[var(--radius-inner)] px-3 py-2 transition-colors hover:bg-[var(--bg-surface-active)]"
                      >
                        <div className="text-sm font-semibold text-[var(--text-primary)]">
                          College admin
                        </div>
                        <div className="text-xs text-[var(--text-secondary)]">
                          Branches &amp; paper approvals
                        </div>
                      </Link>
                    )}
                    {isSuperAdmin && (
                      <Link
                        href="/admin/super"
                        onClick={() => setConsolesOpen(false)}
                        className="mt-0.5 block rounded-[var(--radius-inner)] px-3 py-2 transition-colors hover:bg-[var(--bg-surface-active)]"
                      >
                        <div className="text-sm font-semibold text-[var(--text-primary)]">
                          Super admin
                        </div>
                        <div className="text-xs text-[var(--text-secondary)]">
                          Platform governance
                        </div>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            )}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={isMarketplaceWalletEnabled ? "/tasks/new" : "/library/upload"}
              className="btn-primary hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-[var(--radius-inner)] px-3.5 py-2 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>{isMarketplaceWalletEnabled ? "Post task" : "Upload paper"}</span>
            </Link>

            <div className="flex items-center gap-2 shrink-0 pl-1">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-sunken)] text-xs font-semibold text-[var(--text-secondary)]">
                {initials}
              </div>
              <span className="hidden sm:inline-block max-w-[110px] truncate text-sm font-medium text-[var(--text-primary)]">
                {user.name?.split(" ")[0] || "Student"}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                title="Sign out"
                aria-label="Sign out"
                className="rounded-[var(--radius-inner)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)] cursor-pointer"
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-3 space-y-1">
            <div className="pb-2 mb-2 border-b border-[var(--border-hairline)]">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {user.name || "Student"}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">{user.email}</p>
            </div>

            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2.5 rounded-[var(--radius-inner)] px-3 py-2 text-sm transition-colors ${
                    active
                      ? "bg-[var(--bg-sunken)] font-semibold text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-active)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}

            {isCollegeAdmin && (
              <Link
                href="/admin/college"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-[var(--radius-inner)] px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-active)] hover:text-[var(--text-primary)]"
              >
                <span>College admin</span>
              </Link>
            )}
            {isSuperAdmin && (
              <Link
                href="/admin/super"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-[var(--radius-inner)] px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-surface-active)] hover:text-[var(--text-primary)]"
              >
                <span>Super admin</span>
              </Link>
            )}

            <div className="pt-2 mt-2 border-t border-[var(--border-hairline)] flex items-center justify-between">
              <Link
                href={isMarketplaceWalletEnabled ? "/tasks/new" : "/library/upload"}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-[var(--accent-primary)]"
              >
                {isMarketplaceWalletEnabled ? "Post task" : "Upload paper"}
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="text-sm font-medium text-[var(--status-danger)] hover:underline cursor-pointer disabled:opacity-50"
              >
                Sign out
              </button>
            </div>
          </div>
        )}
      </header>

      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center justify-around">
          {(isMarketplaceWalletEnabled
            ? [
                { href: "/dashboard", label: "Home", icon: LayoutDashboard, active: pathname === "/dashboard" },
                { href: "/library", label: "Library", icon: BookOpen, active: pathname.startsWith("/library") },
                { href: "/tasks/new", label: "Post", icon: Plus, active: pathname === "/tasks/new" },
                { href: "/tasks/my", label: "Tasks", icon: ClipboardList, active: pathname.startsWith("/tasks/my") },
                { href: "/wallet", label: "Wallet", icon: Wallet, active: pathname.startsWith("/wallet") },
              ]
            : [
                { href: "/dashboard", label: "Home", icon: LayoutDashboard, active: pathname === "/dashboard" },
                { href: "/library", label: "Library", icon: BookOpen, active: pathname === "/library" },
                { href: "/library/upload", label: "Upload", icon: Plus, active: pathname === "/library/upload" },
                { href: "/library/search", label: "Search", icon: Search, active: pathname.startsWith("/library/search") },
                { href: "/library/bookmarks", label: "Saved", icon: Bookmark, active: pathname.startsWith("/library/bookmarks") },
              ]
          ).map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-w-[44px] min-h-[44px] flex-col items-center justify-center gap-0.5 px-2 text-xs transition-colors ${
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
        </div>
      </nav>
    </>
  );
}
