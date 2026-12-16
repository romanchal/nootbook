"use client";

import { useTransition } from "react";
import { formatPaiseToRupees } from "@/lib/money";
import { depositEscrowManualAction } from "@/features/wallet/actions";
import { BID_STATUS_META } from "./format";
import type { BidStatus } from "@/generated/prisma/client";

interface BidItem {
  id: string;
  amountPaise: number;
  message: string | null;
  status: BidStatus;
  createdAt: Date | string;
  earner: {
    id: string;
    name: string;
    reviewsReceived: Array<{ rating: number }>;
  };
}

interface BidsListProps {
  taskId: string;
  taskStatus: string;
  bids: BidItem[];
  isOwner: boolean;
}

export function BidsList({ taskId, taskStatus, bids, isOwner }: BidsListProps) {
  const [isPending, startTransition] = useTransition();

  function handleAcceptBid(bidId: string) {
    if (!confirm("Accept this proposal and deposit escrow funds in manual mode?")) {
      return;
    }

    startTransition(async () => {
      const res = await depositEscrowManualAction(taskId, bidId);
      if (res.error) {
        alert(res.error);
      }
    });
  }

  if (bids.length === 0) {
    return (
      <div className="atelier-card p-8 text-center text-sm text-[var(--text-secondary)]">
        No bids have been submitted yet. Verified campus earners will review your task and propose bids shortly.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {bids.map((bid) => {
        const meta = BID_STATUS_META[bid.status];
        const ratings = bid.earner.reviewsReceived;
        const avgRating =
          ratings.length > 0
            ? (ratings.reduce((acc, r) => acc + r.rating, 0) / ratings.length).toFixed(1)
            : null;

        return (
          <div
            key={bid.id}
            className="atelier-card space-y-3 p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {bid.earner.name}
                </span>

                {avgRating ? (
                  <span className="text-xs font-medium tabular-nums text-[var(--text-secondary)]">
                    {avgRating} / 5 ({ratings.length})
                  </span>
                ) : (
                  <span className="text-xs text-[var(--text-secondary)]">New earner</span>
                )}

                <span
                  className={`rounded-[var(--radius-badge)] border px-2 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>
              </div>

              <div className="font-display text-base font-semibold tabular-nums text-[var(--text-primary)]">
                {formatPaiseToRupees(bid.amountPaise)}
              </div>
            </div>

            {bid.message && (
              <p className="border-t border-[var(--border-subtle)] pt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                {bid.message}
              </p>
            )}

            {isOwner && taskStatus === "OPEN" && bid.status === "PENDING" && (
              <div className="flex justify-end border-t border-[var(--border-subtle)] pt-3">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleAcceptBid(bid.id)}
                  className="btn-primary rounded-[var(--radius-inner)] px-4 py-2 text-xs font-semibold transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
                >
                  {isPending ? "Depositing escrow..." : "Accept proposal & deposit escrow"}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
