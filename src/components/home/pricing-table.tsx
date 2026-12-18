"use client";

import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { isMarketplaceWalletEnabled } from "@/lib/features";

interface PricingTier {
  name: string;
  subtitle: string;
  price: string;
  period: string;
  description: string;
  isPrimary: boolean;
  features: string[];
  ctaText: string;
  ctaLink: string;
  secondaryText?: string;
  secondaryLink?: string;
}

const ALL_TIERS: PricingTier[] = [
  {
    name: "Student library",
    subtitle: "Free forever",
    price: "₹0",
    period: "always free for students",
    description:
      "Full academic access for all students of Priyadarshini Bhagwati College of Engineering, Nagpur.",
    isPrimary: true,
    features: [
      "Access to all 8 PBCOE engineering branches",
      "7 official Semester 3 Term I & II exam papers",
      "Bloom's Taxonomy (BL1–BL5) and Course Outcomes",
      "Printable exam sheet viewer and PDF downloads",
    ],
    ctaText: "Browse academic library",
    ctaLink: "/library",
  },
  {
    name: "Student earner",
    subtitle: "Zero onboarding fee",
    price: "₹0",
    period: "verified campus peers",
    description:
      "Earn by assisting classmates with lab record formatting, seminar slides, and study notes.",
    isPrimary: false,
    features: [
      "Browse and bid on campus task requests",
      "Double-entry escrow protection for payouts",
      "Payout requests via UPI or bank transfer",
      "Admin-backed dispute resolution",
    ],
    ctaText: "Open earner workspace",
    ctaLink: "/earner",
  },
  {
    name: "Campus governance",
    subtitle: "Role-isolated consoles",
    price: "Institutional",
    period: "faculty and platform admins",
    description:
      "Separate consoles for branch moderation, verified exam paper publishing, and repository governance.",
    isPrimary: false,
    features: [
      "Branch activation control across all 8 departments",
      "Verify and approve student submissions and term papers",
      "Role assignment (CLASS_ADMIN, COLLEGE_ADMIN, SUPER_ADMIN)",
      "Repository moderation and audit logs",
    ],
    ctaText: "College admin console",
    ctaLink: "/admin/college",
    secondaryText: "Super admin console",
    secondaryLink: "/admin/super",
  },
];

export function PricingTable() {
  const tiers = isMarketplaceWalletEnabled
    ? ALL_TIERS
    : ALL_TIERS.filter((tier) => tier.name !== "Student earner");

  return (
    <section
      id="pricing"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-[var(--section-py-normal)]"
    >
      <div className="mx-auto max-w-[var(--container-max)] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl space-y-2 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
            Access tiers and governance
          </h2>
          <p className="mx-auto max-w-[65ch] text-sm text-[var(--text-secondary)] leading-relaxed [text-wrap:pretty]">
            Academic archives remain permanently free for every student, backed by role-isolated campus governance consoles.
          </p>
        </div>

        <div
          className={`grid grid-cols-1 gap-6 ${
            tiers.length === 2 ? "mx-auto max-w-4xl lg:grid-cols-2" : "lg:grid-cols-3"
          }`}
        >
          {tiers.map((tier) => (
            <article
              key={tier.name}
              className="atelier-card flex min-w-0 flex-col justify-between p-6 sm:p-8"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    {tier.name}
                  </h3>
                  <span className="text-xs text-[var(--text-secondary)] shrink-0">
                    {tier.subtitle}
                  </span>
                </div>

                <div className="py-5">
                  <div className="font-display text-3xl xl:text-4xl font-semibold tabular-nums text-[var(--text-primary)]">
                    {tier.price}
                  </div>
                  <div className="mt-1 text-xs text-[var(--text-secondary)]">
                    {tier.period}
                  </div>
                </div>

                <p className="mb-6 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {tier.description}
                </p>

                <ul className="space-y-2.5 border-t border-[var(--border-subtle)] pt-5">
                  {tier.features.map((feature, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 space-y-2.5 border-t border-[var(--border-subtle)] pt-5">
                <Link
                  href={tier.ctaLink}
                  className={`flex w-full items-center justify-center gap-2 rounded-[var(--radius-inner)] py-2.5 text-sm font-semibold transition-colors ${
                    tier.isPrimary
                      ? "btn-primary hover:bg-[var(--accent-hover)]"
                      : "border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-active)]"
                  }`}
                >
                  <span>{tier.ctaText}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                {tier.secondaryLink && tier.secondaryText && (
                  <Link
                    href={tier.secondaryLink}
                    className="flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    <span>{tier.secondaryText}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
