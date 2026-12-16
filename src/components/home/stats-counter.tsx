"use client";

import { useEffect, useState } from "react";

interface StatItem {
  target: number;
  suffix: string;
  label: string;
  description: string;
}

const STATS_DATA: StatItem[] = [
  {
    target: 8,
    suffix: "",
    label: "Engineering branches",
    description: "PBCOE autonomous departments (AI live, 7 in preparation)",
  },
  {
    target: 7,
    suffix: "",
    label: "Official Sem 3 papers",
    description: "Verified Term I and Term II consolidated exam papers",
  },
  {
    target: 100,
    suffix: "%",
    label: "Bloom's taxonomy mapped",
    description: "Every question mapped with BL1–BL5 and course outcomes",
  },
  {
    target: 0,
    suffix: "₹",
    label: "Platform fee for students",
    description: "Permanent free access to official syllabi and papers",
  },
];

export function StatsCounter() {
  const [counts, setCounts] = useState<number[]>(STATS_DATA.map((item) => item.target));

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const duration = 700;
    const steps = 24;
    const intervalTime = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      setCounts(
        STATS_DATA.map((item) => {
          if (item.target === 0) return 0;
          const progress = Math.min(step / steps, 1);
          const easeOut = 1 - Math.pow(1 - progress, 3);
          return Math.round(item.target * easeOut);
        }),
      );

      if (step >= steps) {
        clearInterval(timer);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-[var(--section-py-tight)]">
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 lg:px-8">
        <div className="inline-metric-strip md:grid-cols-4">
          {STATS_DATA.map((item, idx) => {
            const displayValue =
              item.target === 0 ? "₹0" : `${counts[idx]}${item.suffix}`;

            return (
              <div key={item.label} className="metric-cell">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  {item.label}
                </span>
                <span className="font-display text-3xl font-semibold tabular-nums text-[var(--text-primary)]">
                  {displayValue}
                </span>
                <span className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {item.description}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
