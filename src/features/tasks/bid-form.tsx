"use client";

import { useState, useTransition } from "react";
import { submitBidAction, withdrawBidAction } from "./actions";

interface BidFormProps {
  taskId: string;
  defaultAmountRupees: number;
  existingBid?: {
    id: string;
    amountPaise: number;
    message: string | null;
    status: string;
  } | null;
}

export function BidForm({ taskId, defaultAmountRupees, existingBid }: BidFormProps) {
  const [amountRupees, setAmountRupees] = useState<number>(
    existingBid ? Math.round(existingBid.amountPaise / 100) : defaultAmountRupees,
  );
  const [message, setMessage] = useState<string>(existingBid?.message || "");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const earnerCut = Math.round(amountRupees * 0.9);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData();
    formData.set("taskId", taskId);
    formData.set("amountRupees", String(amountRupees));
    if (message.trim()) {
      formData.set("message", message.trim());
    }

    startTransition(async () => {
      const res = await submitBidAction(formData);
      if (res.error) {
        setError(res.error);
      }
    });
  }

  function handleWithdraw() {
    if (!existingBid || !confirm("Are you sure you want to withdraw your bid?")) return;
    setError(null);

    startTransition(async () => {
      const res = await withdrawBidAction(existingBid.id, taskId);
      if (res.error) {
        setError(res.error);
      }
    });
  }

  return (
    <div className="atelier-card p-5 space-y-4">
      <div>
        <h3 className="text-base font-semibold text-[var(--text-primary)]">
          {existingBid ? "Update your proposal" : "Submit a bid"}
        </h3>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          Verified earners can submit custom pricing and outline their delivery approach.
        </p>
      </div>

      {error && (
        <div className="rounded-[var(--radius-inner)] border border-[var(--status-danger)] bg-[var(--bg-sunken)] p-3 text-xs font-medium text-[var(--status-danger)]">
          {error}
        </div>
      )}

      {existingBid && existingBid.status === "PENDING" && (
        <div className="flex items-center justify-between gap-2 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] p-3 text-xs text-[var(--text-primary)]">
          <span className="tabular-nums">
            Active pending bid: ₹{Math.round(existingBid.amountPaise / 100)}
          </span>
          <button
            type="button"
            onClick={handleWithdraw}
            disabled={isPending}
            className="font-semibold text-[var(--status-danger)] hover:underline cursor-pointer"
          >
            Withdraw bid
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <div className="space-y-1.5">
          <label htmlFor="bid-amount" className="block font-medium text-[var(--text-primary)]">
            Proposed bid amount (₹)
          </label>
          <input
            id="bid-amount"
            type="number"
            min={50}
            max={10000}
            step={25}
            required
            value={amountRupees}
            onChange={(e) => setAmountRupees(Number(e.target.value))}
            className="h-9 w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm tabular-nums text-[var(--text-primary)] focus:border-[var(--border-focus)]"
          />
          <div className="text-xs text-[var(--text-secondary)] tabular-nums">
            Estimated payout after 10% commission:{" "}
            <strong className="font-semibold text-[var(--status-success)]">₹{earnerCut}</strong>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="bid-message" className="block font-medium text-[var(--text-primary)]">
            Approach and delivery note
          </label>
          <textarea
            id="bid-message"
            rows={3}
            maxLength={500}
            placeholder="Explain your relevant experience, tools, or estimated turnaround..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="btn-primary h-10 w-full rounded-[var(--radius-inner)] text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
        >
          {isPending
            ? "Submitting..."
            : existingBid
              ? "Update bid proposal"
              : "Submit bid proposal"}
        </button>
      </form>
    </div>
  );
}
