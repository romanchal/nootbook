"use client";

import { useState, useTransition } from "react";
import { requestPayoutAction } from "./actions";

interface PayoutFormProps {
  availableRupees: number;
  kycVerified: boolean;
}

export function PayoutForm({ availableRupees, kycVerified }: PayoutFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [amountRupees, setAmountRupees] = useState<number>(Math.min(availableRupees, 500));
  const [notes, setNotes] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData();
    formData.set("amountRupees", String(amountRupees));
    if (notes.trim()) {
      formData.set("notes", notes.trim());
    }

    startTransition(async () => {
      const res = await requestPayoutAction(formData);
      if (res.error) {
        setError(res.error);
      } else {
        setSuccess(true);
        setIsOpen(false);
      }
    });
  }

  if (!kycVerified) {
    return (
      <div className="max-w-md rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] p-4 text-xs text-[var(--text-secondary)] space-y-1">
        <div className="font-semibold text-[var(--status-warning)]">
          KYC verification required for payouts
        </div>
        <p className="leading-relaxed">
          In accordance with RBI payment regulations (Section 17.6), earners must complete KYC verification before requesting a withdrawal. Contact your college admin to verify your student ID.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {success && (
        <div className="rounded-[var(--radius-inner)] border border-[var(--status-success)] bg-[var(--bg-sunken)] p-3 text-xs font-medium text-[var(--status-success)]">
          Withdrawal request submitted. It will be reviewed and transferred to your registered UPI or bank account.
        </div>
      )}

      {!isOpen ? (
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            setSuccess(false);
            setError(null);
          }}
          disabled={availableRupees < 100}
          className="btn-primary inline-flex items-center rounded-[var(--radius-inner)] px-4 py-2 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
        >
          Withdraw earnings
        </button>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="atelier-card space-y-3 p-4 text-xs"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
              Request withdrawal
            </h4>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {error && <p className="font-medium text-[var(--status-danger)]">{error}</p>}

          <div className="space-y-1">
            <label htmlFor="payout-amount" className="text-[var(--text-secondary)]">
              Amount to withdraw (₹)
            </label>
            <input
              id="payout-amount"
              type="number"
              min={100}
              max={availableRupees}
              step={50}
              required
              value={amountRupees}
              onChange={(e) => setAmountRupees(Number(e.target.value))}
              className="h-9 w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm tabular-nums text-[var(--text-primary)]"
            />
            <span className="text-xs text-[var(--text-secondary)] tabular-nums">
              Available: ₹{availableRupees.toLocaleString("en-IN")} · Min ₹100
            </span>
          </div>

          <div className="space-y-1">
            <label htmlFor="payout-notes" className="text-[var(--text-secondary)]">
              UPI ID or account note
            </label>
            <input
              id="payout-notes"
              type="text"
              placeholder="e.g. username@okhdfcbank"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="h-9 w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-mono text-[var(--text-primary)]"
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={isPending}
              className="btn-primary rounded-[var(--radius-inner)] px-4 py-2 text-xs font-semibold transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
            >
              {isPending ? "Submitting..." : "Confirm withdrawal request"}
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-xs text-[var(--text-secondary)] hover:underline cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
