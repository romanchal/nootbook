"use client";

import { useState } from "react";
import { submitResourceReport } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ReportResourceButton({ resourceId }: { resourceId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    const formData = new FormData();
    formData.append("resourceId", resourceId);
    formData.append("reason", reason);

    const res = await submitResourceReport(formData);
    if (res?.error) {
      setStatus("error");
      setErrorMessage(res.error);
    } else {
      setStatus("success");
      setTimeout(() => {
        setOpen(false);
        setStatus("idle");
        setReason("");
      }, 1500);
    }
  }

  if (!open) {
    return (
      <Button
        onClick={() => setOpen(true)}
        variant="ghost"
        size="sm"
        className="text-xs text-[var(--text-secondary)] hover:text-[var(--status-danger)] cursor-pointer"
      >
        Report
      </Button>
    );
  }

  return (
    <div className="mt-3 rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] p-3 text-left">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[var(--status-danger)]">
          Report this resource
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          Cancel
        </button>
      </div>

      {status === "success" ? (
        <p className="mt-2 text-xs font-medium text-[var(--status-success)]">
          Report submitted. A class admin will review it shortly.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-2 space-y-2">
          <Input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason (e.g., incorrect syllabus, illegible, copyright)..."
            required
            className="h-8 text-xs"
          />
          {status === "error" && (
            <p className="text-xs text-[var(--status-danger)]">{errorMessage}</p>
          )}
          <Button
            type="submit"
            disabled={status === "submitting"}
            size="sm"
            variant="destructive"
            className="w-full h-8 text-xs cursor-pointer"
          >
            {status === "submitting" ? "Submitting..." : "Confirm report"}
          </Button>
        </form>
      )}
    </div>
  );
}
