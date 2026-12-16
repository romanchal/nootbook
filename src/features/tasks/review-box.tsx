"use client";

import { useState, useTransition } from "react";
import { submitTaskReviewAction } from "./actions";

interface ReviewBoxProps {
  taskId: string;
  isOwner: boolean;
  earnerName?: string;
  existingReview?: {
    id: string;
    rating: number;
    comment: string | null;
    createdAt: Date | string;
    reviewer: { name: string };
  } | null;
}

export function ReviewBox({
  taskId,
  isOwner,
  earnerName = "the earner",
  existingReview,
}: ReviewBoxProps) {
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData();
    formData.set("taskId", taskId);
    formData.set("rating", String(rating));
    if (comment.trim()) {
      formData.set("comment", comment.trim());
    }

    startTransition(async () => {
      const res = await submitTaskReviewAction(formData);
      if (res.error) {
        setError(res.error);
      }
    });
  }

  if (existingReview) {
    return (
      <div className="atelier-card p-5 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Task review and rating
          </h3>
          <span className="text-sm font-semibold tabular-nums text-[var(--text-primary)]">
            {existingReview.rating} / 5
          </span>
        </div>

        {existingReview.comment && (
          <p className="border-l-2 border-[var(--border-hairline)] pl-3 text-sm italic text-[var(--text-secondary)]">
            &ldquo;{existingReview.comment}&rdquo;
          </p>
        )}

        <div className="text-xs text-[var(--text-secondary)] tabular-nums">
          Reviewed by{" "}
          <strong className="font-medium text-[var(--text-primary)]">
            {existingReview.reviewer.name}
          </strong>{" "}
          on {new Date(existingReview.createdAt).toLocaleDateString("en-IN")}
        </div>
      </div>
    );
  }

  if (isOwner) {
    return (
      <div className="atelier-card p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Leave a review for {earnerName}
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Your rating helps classmates identify reliable campus earners.
          </p>
        </div>

        {error && (
          <div className="rounded-[var(--radius-inner)] border border-[var(--status-danger)] bg-[var(--bg-sunken)] p-3 text-xs font-medium text-[var(--status-danger)]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="space-y-1.5">
            <label className="block font-medium text-[var(--text-primary)]">
              Rating (1 to 5)
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`h-8 w-8 rounded-[var(--radius-inner)] border text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                    star <= rating
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                  }`}
                >
                  {star}
                </button>
              ))}
              <span className="ml-2 font-medium tabular-nums text-[var(--text-primary)]">
                {rating} / 5
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="review-comment" className="block font-medium text-[var(--text-primary)]">
              Feedback comments (optional)
            </label>
            <textarea
              id="review-comment"
              rows={3}
              maxLength={500}
              placeholder="How was the communication, turnaround time, and deliverable quality?"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="btn-primary h-10 w-full rounded-[var(--radius-inner)] text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
          >
            {isPending ? "Submitting..." : "Submit review"}
          </button>
        </form>
      </div>
    );
  }

  return null;
}
