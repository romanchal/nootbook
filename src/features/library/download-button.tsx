"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { downloadResource } from "./actions";

interface ResourceDownloadButtonProps {
  resourceId: string;
  initialDownloads: number;
  fileName: string;
}

export function ResourceDownloadButton({
  resourceId,
  initialDownloads,
  fileName,
}: ResourceDownloadButtonProps) {
  const [downloads, setDownloads] = useState(initialDownloads);
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    setLoading(true);
    try {
      const res = await downloadResource(resourceId);
      if (res?.downloadCount) {
        setDownloads(res.downloadCount);
      }

      const fileUrl = res?.fileKey
        ? `/${res.fileKey}`
        : "/papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf";
      const a = document.createElement("a");
      a.href = fileUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error("Download failed:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={loading}
      className="btn-primary inline-flex items-center gap-1.5 rounded-[var(--radius-inner)] px-3.5 py-2 text-sm font-semibold tabular-nums transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
    >
      <Download className="h-4 w-4" />
      <span>{loading ? "Downloading..." : `Download (${downloads})`}</span>
    </button>
  );
}
