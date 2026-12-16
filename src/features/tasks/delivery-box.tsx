"use client";

import { useState, useTransition } from "react";
import { deliverTaskAction, acceptTaskDeliveryAction } from "./actions";
import { releaseEscrowAction } from "@/features/wallet/actions";

interface DeliveryBoxProps {
  taskId: string;
  status: string;
  isOwner: boolean;
  isAssignedEarner: boolean;
  earnerName?: string;
  deliveryNotes?: string | null;
}

export function DeliveryBox({
  taskId,
  status,
  isOwner,
  isAssignedEarner,
  earnerName = "The assigned earner",
  deliveryNotes,
}: DeliveryBoxProps) {
  const [notes, setNotes] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDeliver(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!notes.trim()) return;
    setError(null);

    const formData = new FormData();
    formData.set("taskId", taskId);
    formData.set("deliveryNotes", notes.trim());

    startTransition(async () => {
      const res = await deliverTaskAction(formData);
      if (res.error) {
        setError(res.error);
      }
    });
  }

  function handleAccept() {
    if (
      !confirm(
        "Accept this delivery? This will release escrow funds to the earner and conclude the task.",
      )
    ) {
      return;
    }
    setError(null);

    startTransition(async () => {
      const res = await releaseEscrowAction(taskId);
      if (res.error) {
        const fallbackRes = await acceptTaskDeliveryAction(taskId);
        if (fallbackRes.error) {
          setError(res.error);
        }
      }
    });
  }

  if (status === "OPEN" || status === "CANCELLED") {
    return null;
  }

  return (
    <div className="atelier-card p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Task delivery and handover
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Peer delivery submission and requester inspection
          </p>
        </div>

        <span
          className={`rounded-[var(--radius-badge)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] px-2.5 py-0.5 text-xs font-medium ${
            status === "ACCEPTED"
              ? "text-[var(--status-success)]"
              : status === "DELIVERED"
                ? "text-[var(--status-info)]"
                : "text-[var(--text-primary)]"
          }`}
        >
          {status}
        </span>
      </div>

      {error && (
        <div className="rounded-[var(--radius-inner)] border border-[var(--status-danger)] bg-[var(--bg-sunken)] p-3 text-xs font-medium text-[var(--status-danger)]">
          {error}
        </div>
      )}

      {status === "ASSIGNED" && isAssignedEarner && (
        <form onSubmit={handleDeliver} className="space-y-3 text-xs">
          <div className="space-y-1.5">
            <label htmlFor="delivery-notes" className="block font-medium text-[var(--text-primary)]">
              Delivery notes and file links
            </label>
            <textarea
              id="delivery-notes"
              rows={4}
              required
              minLength={5}
              placeholder="Paste links to formatted files, code repositories, or summary of completed work..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="btn-primary h-10 w-full rounded-[var(--radius-inner)] text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
          >
            {isPending ? "Submitting..." : "Submit delivery"}
          </button>
        </form>
      )}

      {status === "ASSIGNED" && !isAssignedEarner && (
        <div className="py-3 text-sm text-[var(--text-secondary)]">
          {earnerName} is currently working on this task. Once they submit their delivery, you can inspect and accept it here.
        </div>
      )}

      {status === "DELIVERED" && (
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              Work delivered by {earnerName}
            </div>
            {deliveryNotes && (
              <p className="rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] p-3 font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap">
                {deliveryNotes}
              </p>
            )}
          </div>

          {isOwner && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
              <span className="text-xs text-[var(--text-secondary)]">
                Inspect the delivery before releasing escrow funds.
              </span>
              <button
                type="button"
                onClick={handleAccept}
                disabled={isPending}
                className="btn-primary rounded-[var(--radius-inner)] px-4 py-2 text-xs font-semibold transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
              >
                {isPending ? "Accepting..." : "Accept delivery & complete task"}
              </button>
            </div>
          )}
        </div>
      )}

      {status === "ACCEPTED" && (
        <div className="text-sm font-medium text-[var(--status-success)]">
          Task completed. Escrow funds have been settled.
        </div>
      )}
    </div>
  );
}
