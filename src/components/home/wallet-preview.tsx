"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function WalletPreview() {
  return (
    <section
      id="wallet"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-[var(--section-py-normal)]"
    >
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Unified Ledger Specimen */}
          <div className="lg:col-span-5">
            <article className="atelier-card p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  PBCOE student escrow
                </span>
                <span className="font-mono text-xs text-[var(--text-secondary)]">
                  Double-entry ledger
                </span>
              </div>

              <div className="grid grid-cols-2 divide-x divide-[var(--border-hairline)] border-b border-[var(--border-hairline)] py-5">
                <div className="pr-4 space-y-1">
                  <p className="text-xs text-[var(--text-secondary)]">Available balance</p>
                  <p className="font-display text-3xl font-semibold tabular-nums text-[var(--text-primary)]">
                    ₹1,240.00
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">Ready to withdraw</p>
                </div>
                <div className="pl-4 space-y-1">
                  <p className="text-xs text-[var(--text-secondary)]">Held in escrow</p>
                  <p className="font-display text-3xl font-semibold tabular-nums text-[var(--text-primary)]">
                    ₹450.00
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">Locked on active tasks</p>
                </div>
              </div>

              <div className="divide-y divide-[var(--border-subtle)] py-2">
                <div className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">
                      Data Structure lab record solved
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Credit · Released after verification
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums text-[var(--status-success)]">
                    +₹180.00
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">
                      OS seminar PPT request posted
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Debit · Moved to escrow hold
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                    -₹250.00
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
                <span className="text-xs text-[var(--text-secondary)]">
                  Exact paise precision (₹0.01)
                </span>
                <Link
                  href="/wallet"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  <span>Open wallet</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          </div>

          {/* Right Column: Clear Conceptual Breakdown */}
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              Student wallet and double-entry ledger
            </h2>

            <p className="max-w-[65ch] text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed [text-wrap:pretty]">
              Every rupee deposited, locked in escrow, or paid out writes balanced debit and credit legs in an append-only ledger — ensuring zero discrepancies for students and earners.
            </p>

            <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              <div className="py-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  1. Balanced escrow holds
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                  Accepting a peer proposal moves funds from your available balance into an immutable escrow hold rather than paying upfront.
                </p>
              </div>
              <div className="py-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  2. Student UPI &amp; bank withdrawals
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                  Once deliverables are approved, funds credit the earner&apos;s available balance for direct UPI or bank payout requests.
                </p>
              </div>
              <div className="py-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  3. Admin-backed dispute settlement
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                  If a delivery is contested, college administrators inspect submission notes and resolve the escrow hold fairly.
                </p>
              </div>
            </div>

            <div>
              <Link
                href="/wallet"
                className="btn-primary inline-flex items-center gap-2 rounded-[var(--radius-inner)] px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)]"
              >
                <span>Access student wallet</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
