import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAppUser } from "@/features/auth/guards";
import { isMarketplaceWalletEnabled } from "@/lib/features";
import { getUserWalletOverview } from "@/features/wallet/queries";
import { PayoutForm } from "@/features/wallet/payout-form";
import { formatPaiseToRupees } from "@/lib/money";
import { AppNavbar } from "@/components/layout/app-navbar";

export const dynamic = "force-dynamic";

export default async function WalletPage() {
  if (!isMarketplaceWalletEnabled) {
    redirect("/dashboard");
  }

  const user = await requireAppUser();
  const collegeId = user.collegeId;

  if (!collegeId) {
    return (
      <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <AppNavbar
          user={{
            id: user.id,
            name: user.name || "Student",
            email: user.email,
            collegeName: user.college?.name,
            collegeCity: user.college?.city,
            roles: user.roles,
          }}
        />
        <main className="mx-auto max-w-4xl px-4 py-12 text-center">
          <p className="text-sm text-[var(--status-danger)]">No college associated with your account.</p>
        </main>
      </div>
    );
  }

  const { wallet, ledgerEntries, payouts } = await getUserWalletOverview(collegeId, user.id);
  const availableRupees = Math.round(wallet.availablePaise / 100);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-20 lg:pb-12">
      <AppNavbar
        user={{
          id: user.id,
          name: user.name || "Student",
          email: user.email,
          collegeName: user.college?.name,
          collegeCity: user.college?.city,
          roles: user.roles,
        }}
      />

      <main className="mx-auto flex w-full max-w-[var(--container-max)] flex-col gap-8 px-4 py-8 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Link href="/dashboard" className="hover:text-[var(--text-primary)] transition-colors">
            Dashboard
          </Link>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="font-semibold text-[var(--text-primary)]">Wallet and ledger</span>
        </nav>

        {/* Unboxed Header + Payout Action */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-hairline)] pb-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              Student wallet and ledger
            </h1>
            <p className="max-w-[65ch] text-sm text-[var(--text-secondary)] [text-wrap:pretty]">
              Double-entry ledger with paise-level accounting. Task escrows and payouts maintain strict debit-credit balance.
            </p>
          </div>
          <PayoutForm availableRupees={availableRupees} kycVerified={user.kycVerified} />
        </section>

        {/* Inline 4-Cell Metric Strip */}
        <section aria-label="Wallet summary" className="inline-metric-strip md:grid-cols-4">
          <div className="metric-cell">
            <span className="text-xs text-[var(--text-secondary)]">Available balance</span>
            <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {formatPaiseToRupees(wallet.availablePaise)}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">Ready to withdraw</span>
          </div>

          <div className="metric-cell">
            <span className="text-xs text-[var(--text-secondary)]">Pending escrow</span>
            <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {formatPaiseToRupees(wallet.pendingPaise)}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">Held for active tasks</span>
          </div>

          <div className="metric-cell">
            <span className="text-xs text-[var(--text-secondary)]">Total earned</span>
            <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {formatPaiseToRupees(wallet.totalEarnedPaise)}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">Accepted deliverables</span>
          </div>

          <div className="metric-cell">
            <span className="text-xs text-[var(--text-secondary)]">Total withdrawn</span>
            <span className="font-display text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
              {formatPaiseToRupees(wallet.totalWithdrawnPaise)}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">Settled payouts</span>
          </div>
        </section>

        {/* Withdrawal Requests */}
        {payouts.length > 0 && (
          <section className="atelier-card overflow-hidden">
            <div className="border-b border-[var(--border-hairline)] px-6 py-4">
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Withdrawal requests
              </h2>
            </div>
            <div className="divide-y divide-[var(--border-subtle)]">
              {payouts.map((po) => (
                <div key={po.id} className="flex items-center justify-between px-6 py-4 text-sm">
                  <div>
                    <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                      {formatPaiseToRupees(po.amountPaise)}
                    </span>
                    <p className="text-xs text-[var(--text-secondary)] tabular-nums mt-0.5">
                      Requested {new Date(po.createdAt).toLocaleDateString("en-IN")}
                      {po.partnerPayoutId ? ` · ${po.partnerPayoutId}` : ""}
                    </p>
                  </div>
                  <span
                    className={`rounded-[var(--radius-badge)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] px-2.5 py-0.5 text-xs font-medium ${
                      po.status === "PAID"
                        ? "text-[var(--status-success)]"
                        : po.status === "REQUESTED"
                        ? "text-[var(--status-warning)]"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {po.status}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Double-Entry Ledger History */}
        <section className="atelier-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-6 py-4">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                Immutable ledger history
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Matching debit and credit movements recorded per transaction
              </p>
            </div>
            <span className="text-sm font-medium tabular-nums text-[var(--text-secondary)]">
              {ledgerEntries.length} {ledgerEntries.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          {ledgerEntries.length === 0 ? (
            <div className="p-10 text-center text-sm text-[var(--text-secondary)]">
              No ledger movements recorded yet. Movements appear when you lock escrow or receive earnings.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-xs font-semibold text-[var(--text-secondary)]">
                    <th className="px-6 py-3">Account</th>
                    <th className="px-6 py-3">Reference</th>
                    <th className="px-6 py-3">Timestamp</th>
                    <th className="px-6 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {ledgerEntries.map((entry) => {
                    const isCredit = entry.creditPaise > 0;
                    const amount = isCredit ? entry.creditPaise : entry.debitPaise;
                    return (
                      <tr
                        key={entry.id}
                        className="border-b border-[var(--border-subtle)] last:border-b-0 hover:bg-[var(--bg-surface-active)]"
                      >
                        <td className="px-6 py-3.5">
                          <div className="font-mono text-xs font-medium text-[var(--text-primary)]">
                            {entry.account}
                          </div>
                          {entry.task && (
                            <Link
                              href={`/tasks/${entry.task.id}`}
                              className="text-sm font-medium text-[var(--accent-primary)] hover:underline"
                            >
                              {entry.task.title}
                            </Link>
                          )}
                        </td>
                        <td className="px-6 py-3.5 text-xs text-[var(--text-secondary)]">
                          <span className="font-mono">{entry.reference}</span>
                          {entry.note ? ` · ${entry.note}` : ""}
                        </td>
                        <td className="px-6 py-3.5 text-xs text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
                          {new Date(entry.createdAt).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </td>
                        <td
                          className={`px-6 py-3.5 text-right font-semibold tabular-nums whitespace-nowrap ${
                            isCredit ? "text-[var(--status-success)]" : "text-[var(--text-primary)]"
                          }`}
                        >
                          {isCredit ? "+" : "-"}
                          {formatPaiseToRupees(amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
