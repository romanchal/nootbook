"use client";

import { useState, useEffect } from "react";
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
  Zap,
  Building2,
  Shield,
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

  const roles = user.roles || [];
  const isEarner = roles.some(
    (r) => r.name === "EARNER" || r.name === "SUPER_ADMIN" || r.name === "COLLEGE_ADMIN",
  );
  const isCollegeAdmin = roles.some((r) =>
    ["CLASS_ADMIN", "DEPARTMENT_ADMIN", "COLLEGE_ADMIN", "SUPER_ADMIN"].includes(r.name),
  );
  const isSuperAdmin = roles.some((r) => r.name === "SUPER_ADMIN");

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
          { href: "/library/search", label: "Search", icon: Search },
          { href: "/library/bookmarks", label: "Bookmarks", icon: Bookmark },
        ]),
    ...(isCollegeAdmin ? [{ href: "/admin/college", label: "College admin", icon: Building2 }] : []),
    ...(isSuperAdmin ? [{ href: "/admin/super", label: "Super admin", icon: Shield }] : []),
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
          !pathname.startsWith("/library/bookmarks"))));

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-glass)] backdrop-blur-[var(--surface-blur)]">
        <div className="mx-auto flex h-16 max-w-[var(--container-max)] items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-inner)] bg-[var(--accent-primary)] text-[var(--accent-foreground)] font-display text-sm font-semibold">
              N
            </div>
            <div className="flex flex-col">
              <span className="font-display text-lg font-semibold tracking-tight text-[var(--text-primary)] leading-none">
                Nootbook
              </span>
              <span className="hidden sm:block text-xs text-[var(--text-secondary)] truncate max-w-[180px] mt-0.5">
                {user.collegeName || "Nagpur Autonomous"}
              </span>
            </div>
          </Link>

          <nav aria-label="Workspace navigation" className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 rounded-[var(--radius-inner)] px-3 py-1.5 text-sm transition-colors ${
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
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href={isMarketplaceWalletEnabled ? "/tasks/new" : "/library/upload"}
              className="btn-primary hidden sm:inline-flex items-center gap-1.5 rounded-[var(--radius-inner)] px-3.5 py-2 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-4 w-4" />
              <span>{isMarketplaceWalletEnabled ? "Post task" : "Upload paper"}</span>
            </Link>

            <div className="flex items-center gap-2 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-1 pl-1.5 pr-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-inner)] bg-[var(--bg-sunken)] text-xs font-semibold text-[var(--text-primary)]">
                {initials}
              </div>
              <span className="hidden sm:inline-block max-w-[110px] truncate text-xs font-medium text-[var(--text-primary)]">
                {user.name?.split(" ")[0] || "Student"}
              </span>
              <form action={signOut} className="inline-flex">
                <button
                  type="submit"
                  title="Sign out"
                  aria-label="Sign out"
                  className="rounded-[var(--radius-inner)] p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-sunken)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </form>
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

            <div className="pt-2 mt-2 border-t border-[var(--border-hairline)] flex items-center justify-between">
              <Link
                href={isMarketplaceWalletEnabled ? "/tasks/new" : "/library/upload"}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-[var(--accent-primary)]"
              >
                {isMarketplaceWalletEnabled ? "Post task" : "Upload paper"}
              </Link>
              <form action={signOut}>
                <button
                  type="submit"
                  className="text-sm font-medium text-[var(--status-danger)] hover:underline cursor-pointer"
                >
                  Sign out
                </button>
              </form>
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
