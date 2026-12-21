"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { isMarketplaceWalletEnabled } from "@/lib/features";

/**
 * Sticky Top Navigation Bar
 * Unified with AppNavbar glass & hairline contract from tokens.css.
 */
export function FixedNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("resize", handleResize);
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { href: "#branches", label: "Branches" },
    { href: "#papers", label: "Papers" },
    ...(isMarketplaceWalletEnabled
      ? [
          { href: "#marketplace", label: "Marketplace" },
          { href: "#wallet", label: "Wallet" },
        ]
      : []),
    { href: "#faqs", label: "FAQs" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-glass)] backdrop-blur-[var(--surface-blur)]">
      <div className="mx-auto flex h-16 max-w-[var(--container-max)] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-inner)] bg-[var(--accent-primary)] text-[var(--accent-foreground)] font-display text-sm font-semibold">
            N
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg font-semibold tracking-tight text-[var(--text-primary)] leading-none">
              Nootbook
            </span>
            <span className="hidden sm:block text-xs text-[var(--text-secondary)] mt-0.5 leading-none">
              PBCOE Autonomous
            </span>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 shrink-0">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap rounded-[var(--radius-inner)] px-3 py-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center shrink-0">
          <Link
            href="/login"
            className="btn-primary inline-flex items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
          >
            <span>Launch portal</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/login"
            className="btn-primary inline-flex items-center rounded-[var(--radius-inner)] px-3 py-1.5 text-sm font-semibold"
          >
            Portal
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)] cursor-pointer"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-16 bottom-0 z-50 flex flex-col overflow-y-auto border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-[var(--radius-inner)] px-3 py-2.5 text-base font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)]"
              >
                {link.label}
              </a>
            ))}

            <div className="mt-4 flex flex-col gap-2.5 border-t border-[var(--border-hairline)] pt-4">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary w-full rounded-[var(--radius-inner)] py-3 text-center text-sm font-semibold"
              >
                Sign in to student portal
              </Link>
              <Link
                href="/library"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-3 text-center text-sm font-medium text-[var(--text-primary)]"
              >
                Open academic library
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
