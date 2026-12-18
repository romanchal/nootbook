"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { isMarketplaceWalletEnabled } from "@/lib/features";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: "What is PBCOE Autonomous and why are papers separate from RTMNU?",
    answer:
      "Priyadarshini Bhagwati College of Engineering, Nagpur has been granted Autonomous academic status. This allows the college to design its own specialized industry curriculum, conduct autonomous Term I and Term II examinations, and evaluate question papers using modern Bloom's Taxonomy standards rather than legacy university formats.",
  },
  {
    question: "What do Bloom's Taxonomy (BL1–BL5) and Course Outcomes (CO) mean on the papers?",
    answer:
      "Each question in the autonomous exam papers is mapped to a Bloom's Level (BL1: Remember, BL2: Understand, BL3: Apply, BL4: Analyze, BL5: Evaluate) and a Course Outcome (CO1 to CO4). This helps students understand the cognitive depth expected in their answers and aligns with NBA/NAAC outcome-based education standards.",
  },
  {
    question: "Are these the official Semester 3 Term I & Term II question papers?",
    answer:
      "Yes. All 7 papers featured in the Nootbook repository are official PBCOE examination papers for the 2026-27 academic session, complete with official document codes (e.g. PBCOE/AI/26-27/DS/AI/T-01), duration (1.30 hr), 30 maximum marks, and instructions.",
  },
  ...(isMarketplaceWalletEnabled
    ? [
        {
          question: "How does the Student Peer Task Marketplace work?",
          answer:
            "Students can request assistance with lab record formatting, seminar presentation slide design, or programming problem solutions. The student sets a task bounty, which is locked safely in double-entry escrow. The payment is only released to the peer student earner once the work is reviewed and approved.",
        },
      ]
    : []),
  {
    question: "Is access to the exam papers and syllabi completely free for students?",
    answer:
      "Yes. The Academic Library, semester subject syllabus lists, interactive paper sheet viewers, and printable/PDF downloads are 100% free forever for all PBCOE students.",
  },
  {
    question: "How do faculty or department admins get access to College Admin?",
    answer:
      "Faculty members registered with their college email address can be provisioned with COLLEGE_ADMIN privileges by the department head or platform super administrator. Once granted, they can manage branches and upload new term papers directly at /admin/college.",
  },
];

export function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleIndex = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section
      id="faqs"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-[var(--section-py-normal)]"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl space-y-2 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
            Frequently asked questions
          </h2>
          <p className="mx-auto max-w-[65ch] text-sm text-[var(--text-secondary)] leading-relaxed [text-wrap:pretty]">
            {isMarketplaceWalletEnabled
              ? "Key details on PBCOE Autonomous papers, Bloom's Taxonomy levels, and the student peer task marketplace."
              : "Key details on PBCOE Autonomous papers, Bloom's Taxonomy levels, and portal access."}
          </p>
        </div>

        {/* Pattern A: Single Grouped Panel with 1px hairline dividers */}
        <div className="atelier-card divide-y divide-[var(--border-subtle)] overflow-hidden">
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index}>
                <button
                  type="button"
                  onClick={() => toggleIndex(index)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-active)] cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-[var(--duration-fast)] ${
                      isOpen ? "rotate-180 text-[var(--text-primary)]" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
