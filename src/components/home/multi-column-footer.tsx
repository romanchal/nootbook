"use client";

import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { isMarketplaceWalletEnabled } from "@/lib/features";

function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function LinkedinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
    </svg>
  );
}

export function MultiColumnFooter() {
  return (
    <footer className="bg-[var(--bg-sunken)] text-[var(--text-secondary)]">
      <div className="mx-auto max-w-[var(--container-max)] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Column 1: Brand & Campus Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-inner)] bg-[var(--accent-primary)] text-[var(--accent-foreground)] font-display text-sm font-semibold">
                N
              </div>
              <span className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Nootbook
              </span>
            </div>

            <p className="max-w-sm text-sm text-[var(--text-secondary)] leading-relaxed">
              {isMarketplaceWalletEnabled
                ? "Academic repository and peer task platform for Priyadarshini Bhagwati College of Engineering, Nagpur (Autonomous)."
                : "Academic repository and exam paper archive for Priyadarshini Bhagwati College of Engineering, Nagpur (Autonomous)."}
            </p>

            <div className="space-y-1 text-xs text-[var(--text-secondary)]">
              <div>Harpur Nagar, Umrer Road, Nagpur, Maharashtra 440024</div>
              <div>Autonomous Academic Cell · Affiliated to Nagpur Board</div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <a
                href="https://github.com/romanchal/nootbook"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub repository"
                className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <GithubIcon className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                aria-label="Community support"
                className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <MessageSquare className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Engineering Branches */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
              Engineering branches
            </h4>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link
                  href="/library/ai"
                  className="font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  Artificial Intelligence (AI)
                </Link>
              </li>
              <li>Computer Science &amp; Eng.</li>
              <li>Information Technology</li>
              <li>Electrical Engineering</li>
              <li>Electronics &amp; Communication</li>
              <li>Electronics &amp; Telecom</li>
              <li>Civil Engineering</li>
              <li>Mechanical Engineering</li>
            </ul>
          </div>

          {/* Column 3: Official Papers */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
              Official papers
            </h4>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <a href="#papers" className="hover:text-[var(--text-primary)]">
                  Semester 3 Term I papers
                </a>
              </li>
              <li>
                <a href="#papers" className="hover:text-[var(--text-primary)]">
                  Semester 3 Term II papers
                </a>
              </li>
              <li>
                <Link
                  href="/library/paper/res-pbcoe-ds-term1"
                  className="hover:text-[var(--text-primary)]"
                >
                  Data Structure (AI301T)
                </Link>
              </li>
              <li>
                <Link
                  href="/library/paper/res-pbcoe-java-term1"
                  className="hover:text-[var(--text-primary)]"
                >
                  Java OOP (AI302T)
                </Link>
              </li>
              <li>
                <Link
                  href="/library/paper/res-pbcoe-eco-term1"
                  className="hover:text-[var(--text-primary)]"
                >
                  Engineering Economics (HUM305T)
                </Link>
              </li>
              <li>
                <Link
                  href="/library/paper/res-pbcoe-evs-term2"
                  className="hover:text-[var(--text-primary)]"
                >
                  Environmental Science (HUT306T)
                </Link>
              </li>
              <li>
                <a
                  href="/papers/PBCOE-Semester-3-Consolidated-Exam-Papers.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[var(--accent-primary)] hover:underline"
                >
                  Download consolidated PDF
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Student Portal */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
              Student portal
            </h4>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>
                <Link href="/library" className="hover:text-[var(--text-primary)]">
                  Academic library
                </Link>
              </li>
              <li>
                <Link
                  href="/library/paper/res-pbcoe-ds-term1"
                  className="hover:text-[var(--text-primary)]"
                >
                  Paper studio
                </Link>
              </li>
              <li>
                <Link href="/library/search" className="hover:text-[var(--text-primary)]">
                  Search papers
                </Link>
              </li>
              {isMarketplaceWalletEnabled && (
                <>
                  <li>
                    <Link href="/tasks" className="hover:text-[var(--text-primary)]">
                      Task marketplace
                    </Link>
                  </li>
                  <li>
                    <Link href="/wallet" className="hover:text-[var(--text-primary)]">
                      Student escrow wallet
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link href="/login" className="hover:text-[var(--text-primary)]">
                  Portal sign in
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--text-secondary)] sm:flex-row">
          <div>
            © {new Date().getFullYear()} Nootbook · Priyadarshini Bhagwati College of Engineering, Nagpur (Autonomous).
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href="#faqs" className="hover:text-[var(--text-primary)]">
              Examination guidelines
            </a>
            <span>·</span>
            <a href="#faqs" className="hover:text-[var(--text-primary)]">
              Bloom&apos;s taxonomy standards
            </a>
            <span>·</span>
            <a href="#contact" className="hover:text-[var(--text-primary)]">
              Academic integrity
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
