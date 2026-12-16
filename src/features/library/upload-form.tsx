"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { uploadResource } from "./actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ResourceType } from "@/generated/prisma/client";
import { RESOURCE_TYPE_META } from "./format";

interface SubjectOption {
  id: string;
  name: string;
  code: string | null;
  departmentName: string;
  semester: number;
}

interface UploadFormProps {
  subjects: SubjectOption[];
  preselectedSubjectId?: string;
}

export function UploadForm({ subjects, preselectedSubjectId }: UploadFormProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState(preselectedSubjectId ?? "");
  const [type, setType] = useState<ResourceType>("OLD_PAPER");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [academicYear, setAcademicYear] = useState("2024-25");
  const [examType, setExamType] = useState("End-Sem");
  const [tags, setTags] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please choose a file to upload.");
      return;
    }
    if (!selectedSubjectId) {
      setError("Please select a subject.");
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("subjectId", selectedSubjectId);
    formData.append("type", type);
    formData.append("title", title);
    formData.append("description", description);
    formData.append("academicYear", academicYear);
    formData.append("examType", examType);
    formData.append("tags", tags);

    const res = await uploadResource(formData);
    setLoading(false);

    if (res?.error) {
      setError(res.error);
    } else {
      setSuccess(true);
    }
  }

  if (success) {
    return (
      <div className="py-6 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--status-success)]">
          <Check className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
          Upload submitted for review
        </h2>
        <p className="mx-auto max-w-md text-sm text-[var(--text-secondary)]">
          Your file has been placed in the{" "}
          <span className="font-semibold text-[var(--text-primary)]">pending queue</span>. Your
          class admin will review and verify it for academic accuracy before publication.
        </p>
        <div className="flex flex-col justify-center gap-2 pt-2 sm:flex-row">
          <Button
            onClick={() => {
              setSuccess(false);
              setTitle("");
              setDescription("");
              setFile(null);
            }}
            variant="outline"
          >
            Upload another resource
          </Button>
          <Link href="/library" className={buttonVariants({ variant: "default" })}>
            Return to library
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-[var(--radius-inner)] border border-[var(--status-danger)] bg-[var(--bg-sunken)] p-3 text-xs text-[var(--status-danger)]">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="subjectSelect">Subject</Label>
        <select
          id="subjectSelect"
          value={selectedSubjectId}
          onChange={(e) => setSelectedSubjectId(e.target.value)}
          required
          className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--border-focus)]"
        >
          <option value="">Select subject</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.code ?? "Core"}) — {s.departmentName} Sem {s.semester}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="typeSelect">Resource category</Label>
        <select
          id="typeSelect"
          value={type}
          onChange={(e) => setType(e.target.value as ResourceType)}
          required
          className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--border-focus)]"
        >
          {Object.entries(RESOURCE_TYPE_META).map(([val, meta]) => (
            <option key={val} value={val}>
              {meta.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="fileInput">Document or file (Max 25 MB)</Label>
        <Input
          id="fileInput"
          type="file"
          accept=".pdf,.docx,.doc,.pptx,.ppt,.jpg,.jpeg,.png,.webp"
          required
          onChange={(e) => {
            const selected = e.target.files?.[0];
            setFile(selected ?? null);
          }}
          className="file:mr-3 file:rounded-[var(--radius-inner)] file:border-0 file:bg-[var(--bg-sunken)] file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-[var(--text-primary)]"
        />
        <p className="text-xs text-[var(--text-secondary)]">
          Accepted: PDF, Word, PowerPoint, or clear scanned images.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="titleInput">Resource title</Label>
        <Input
          id="titleInput"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          minLength={3}
          maxLength={120}
          placeholder="e.g., Winter 2024 End-Sem Question Paper"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="academicYearInput">Academic year</Label>
          <Input
            id="academicYearInput"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            placeholder="e.g. 2024-25"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="examTypeInput">Exam type / tag</Label>
          <Input
            id="examTypeInput"
            value={examType}
            onChange={(e) => setExamType(e.target.value)}
            placeholder="e.g. End-Sem, Mid-Term, Practical"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="descInput">Description (optional)</Label>
        <Input
          id="descInput"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={500}
          placeholder="e.g., Contains detailed marking scheme and solved numericals"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="tagsInput">Tags (optional, comma-separated)</Label>
        <Input
          id="tagsInput"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="e.g., Solved, Topper Notes, Unit 1"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary h-10 w-full rounded-[var(--radius-inner)] text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
      >
        {loading ? "Submitting for review..." : "Submit resource for verification"}
      </button>
    </form>
  );
}
