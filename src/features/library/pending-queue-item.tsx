"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { approveUploadAction, rejectUploadAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatFileSize, RESOURCE_TYPE_META } from "./format";
import type { ResourceType } from "@/generated/prisma/client";

interface PendingResourceItemProps {
  resource: {
    id: string;
    title: string;
    description: string | null;
    fileName: string;
    fileSize: number;
    type: ResourceType;
    academicYear: string | null;
    examType: string | null;
    createdAt: Date;
    uploader: {
      name: string;
      email: string | null;
    };
    subject: {
      name: string;
      code: string | null;
    };
    department: {
      name: string;
      code: string;
    };
    class: {
      semester: number;
    };
  };
}

export function PendingQueueItem({ resource }: PendingResourceItemProps) {
  const [rejecting, setRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const meta = RESOURCE_TYPE_META[resource.type];

  async function handleApprove() {
    setLoading(true);
    setError(null);
    const res = await approveUploadAction(resource.id);
    setLoading(false);
    if (res?.error) {
      setError(res.error);
    }
  }

  async function handleReject(e: React.FormEvent) {
    e.preventDefault();
    if (rejectReason.trim().length < 5) {
      setError("Please provide at least 5 characters for the rejection reason.");
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("resourceId", resource.id);
    formData.append("reason", rejectReason);

    const res = await rejectUploadAction(formData);
    setLoading(false);
    if (res?.error) {
      setError(res.error);
    } else {
      setRejecting(false);
    }
  }

  return (
    <article className="atelier-card flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
          <span
            className={`inline-flex items-center rounded-[var(--radius-badge)] border px-2.5 py-0.5 font-medium ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
          <span className="tabular-nums">
            {resource.department.code} · Sem {resource.class.semester}
          </span>
          {resource.academicYear && (
            <span className="tabular-nums">{resource.academicYear}</span>
          )}
        </div>

        <span className="text-xs tabular-nums text-[var(--text-secondary)]">
          {formatFileSize(resource.fileSize)}
        </span>
      </div>

      <div>
        <h3 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
          {resource.title}
        </h3>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          Subject:{" "}
          <span className="font-medium text-[var(--text-primary)]">{resource.subject.name}</span>
          {resource.subject.code ? ` (${resource.subject.code})` : ""}
        </p>
        {resource.description && (
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] line-clamp-2">
            {resource.description}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
        <div>
          Uploaded by{" "}
          <span className="font-medium text-[var(--text-primary)]">{resource.uploader.name}</span>
          {resource.uploader.email ? ` (${resource.uploader.email})` : ""}
        </div>

        <div className="flex items-center gap-2">
          {!rejecting ? (
            <>
              <Button
                onClick={() => setRejecting(true)}
                disabled={loading}
                variant="outline"
                size="sm"
                className="text-xs text-[var(--status-danger)] cursor-pointer"
              >
                Reject
              </Button>
              <button
                type="button"
                onClick={handleApprove}
                disabled={loading}
                className="btn-primary inline-flex items-center gap-1.5 rounded-[var(--radius-inner)] px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{loading ? "Approving..." : "Approve & publish"}</span>
              </button>
            </>
          ) : (
            <form onSubmit={handleReject} className="flex flex-wrap items-center gap-2">
              <Input
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Reason (e.g. illegible, incorrect semester)..."
                required
                className="h-8 w-64 text-xs"
              />
              <Button
                type="submit"
                disabled={loading}
                variant="destructive"
                size="sm"
                className="text-xs cursor-pointer"
              >
                {loading ? "Rejecting..." : "Confirm reject"}
              </Button>
              <Button
                type="button"
                onClick={() => setRejecting(false)}
                variant="ghost"
                size="sm"
                className="text-xs cursor-pointer"
              >
                Cancel
              </Button>
            </form>
          )}
        </div>
      </div>

      {error && (
        <p className="border-t border-[var(--border-subtle)] pt-2 text-xs text-[var(--status-danger)]">
          {error}
        </p>
      )}
    </article>
  );
}
