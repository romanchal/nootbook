"use client";

import { useState } from "react";
import { Send, CheckCircle2, AlertCircle, Mail, User, BookOpen } from "lucide-react";
import { isMarketplaceWalletEnabled } from "@/lib/features";

interface FormState {
  fullName: string;
  emailOrRoll: string;
  department: string;
  topic: string;
  message: string;
}

export function ContactForm() {
  const [form, setForm] = useState<FormState>({
    fullName: "",
    emailOrRoll: "",
    department: "AI",
    topic: "Exam Paper Feedback",
    message: "",
  });

  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const newErrors: Partial<FormState> = {};

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      newErrors.fullName = "Full name is required.";
    }

    if (!form.emailOrRoll.trim() || form.emailOrRoll.trim().length < 3) {
      newErrors.emailOrRoll = "College email or student roll number is required.";
    }

    if (!form.message.trim() || form.message.trim().length < 10) {
      newErrors.message = "Please provide at least 10 characters describing your inquiry.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        referenceId?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setSubmitError(data.error || "Unable to submit your inquiry. Please try again.");
        return;
      }

      setReferenceId(data.referenceId || "INQ-RECORDED");
    } catch {
      setSubmitError("Network error while sending your inquiry. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-[var(--section-py-normal)]"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl space-y-3 text-center">
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
            Contact student support and faculty
          </h2>
          <p className="mx-auto max-w-[65ch] text-sm text-[var(--text-secondary)] leading-relaxed [text-wrap:pretty]">
            {isMarketplaceWalletEnabled
              ? "Have a question about an exam paper, notice an error in Bloom's marking, or need assistance with your student wallet? Reach out directly."
              : "Have a question about an exam paper, notice an error in Bloom's marking, or need portal assistance? Reach out directly."}
          </p>
        </div>

        <div className="rounded-[var(--radius-outer)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-10 shadow-[var(--shadow-surface)]">
          {referenceId ? (
            <div className="py-10 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-sunken)] text-[var(--status-success)]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-[var(--text-primary)]">
                Inquiry recorded
              </h3>
              <p className="mx-auto max-w-md text-sm text-[var(--text-secondary)] leading-relaxed">
                Your inquiry has been logged for the PBCOE Academic Helpdesk under reference{" "}
                <span className="font-mono font-medium text-[var(--text-primary)]">
                  {referenceId}
                </span>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  setReferenceId(null);
                  setSubmitError(null);
                  setForm({
                    fullName: "",
                    emailOrRoll: "",
                    department: "AI",
                    topic: "Exam Paper Feedback",
                    message: "",
                  });
                }}
                className="btn-primary inline-flex items-center justify-center rounded-[var(--radius-inner)] px-5 py-2.5 text-sm font-semibold cursor-pointer transition-colors hover:bg-[var(--accent-hover)]"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {submitError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-[var(--radius-inner)] border border-[var(--status-danger)] bg-[var(--bg-sunken)] px-4 py-3 text-sm text-[var(--status-danger)]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5 text-left">
                  <label
                    htmlFor="contact-full-name"
                    className="flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)]"
                  >
                    <User className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                    <span>Full name *</span>
                  </label>
                  <input
                    id="contact-full-name"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="e.g. Aarav Deshmukh"
                    className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
                  />
                  {errors.fullName && (
                    <p className="flex items-center gap-1 text-xs font-medium text-[var(--status-danger)]">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 text-left">
                  <label
                    htmlFor="contact-email-roll"
                    className="flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                    <span>College email or roll no. *</span>
                  </label>
                  <input
                    id="contact-email-roll"
                    type="text"
                    value={form.emailOrRoll}
                    onChange={(e) => setForm({ ...form, emailOrRoll: e.target.value })}
                    placeholder="e.g. 26-AI-042 or student@pbcoe.edu"
                    className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
                  />
                  {errors.emailOrRoll && (
                    <p className="flex items-center gap-1 text-xs font-medium text-[var(--status-danger)]">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.emailOrRoll}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5 text-left">
                  <label
                    htmlFor="contact-department"
                    className="flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)]"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                    <span>Department</span>
                  </label>
                  <select
                    id="contact-department"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--border-focus)]"
                  >
                    <option value="AI">Artificial Intelligence (AI)</option>
                    <option value="CSE">Computer Science and Engineering (CSE)</option>
                    <option value="IT">Information Technology (IT)</option>
                    <option value="EE">Electrical Engineering (EE)</option>
                    <option value="ECE">Electronics &amp; Communication (ECE)</option>
                    <option value="ETC">Electronics &amp; Telecommunication (ETC)</option>
                    <option value="CIVIL">Civil Engineering</option>
                    <option value="MECH">Mechanical Engineering</option>
                  </select>
                </div>

                <div className="space-y-1.5 text-left">
                  <label
                    htmlFor="contact-topic"
                    className="text-sm font-medium text-[var(--text-primary)]"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={form.topic}
                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--border-focus)]"
                  >
                    <option value="Exam Paper Feedback">Exam paper question feedback</option>
                    <option value="Bloom's Level Inquiry">Bloom&apos;s level or CO inquiry</option>
                    {isMarketplaceWalletEnabled && (
                      <option value="Student Task Escrow">Student task and wallet escrow</option>
                    )}
                    <option value="Faculty Admin Access">Faculty or college admin access</option>
                    <option value="General Support">General student portal support</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5 text-left">
                <label
                  htmlFor="contact-message"
                  className="text-sm font-medium text-[var(--text-primary)]"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Describe your inquiry, question paper code, or task details..."
                  className="w-full rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)]"
                />
                {errors.message && (
                  <p className="flex items-center gap-1 text-xs font-medium text-[var(--status-danger)]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="text-right">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary inline-flex items-center gap-2 rounded-[var(--radius-inner)] px-6 py-3 text-sm font-semibold transition-colors hover:bg-[var(--accent-hover)] cursor-pointer disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span>{isSubmitting ? "Submitting..." : "Submit inquiry"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
