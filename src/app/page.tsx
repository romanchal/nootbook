import { FixedNavbar } from "@/components/home/fixed-navbar";
import { SplitHero } from "@/components/home/split-hero";
import { StatsCounter } from "@/components/home/stats-counter";
import { ConceptOverview } from "@/components/home/concept-overview";
import { DepartmentsGrid } from "@/components/home/departments-grid";
import { PapersRepository } from "@/components/home/papers-repository";
import { MarketplacePreview } from "@/components/home/marketplace-preview";
import { WalletPreview } from "@/components/home/wallet-preview";
import { PricingTable } from "@/components/home/pricing-table";
import { FAQAccordion } from "@/components/home/faq-accordion";
import { ContactForm } from "@/components/home/contact-form";
import { MultiColumnFooter } from "@/components/home/multi-column-footer";
import { BackToTop } from "@/components/home/back-to-top";
import { isMarketplaceWalletEnabled } from "@/lib/features";

/**
 * Nootbook Homepage
 * Academic Library & Exam Paper Hub for PBCOE Autonomous
 */
export default function Home() {
  return (
    <div className="relative min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent-subtle)] selection:text-[var(--text-primary)]">
      <FixedNavbar />

      <main className="flex-1">
        <SplitHero />
        <StatsCounter />
        <ConceptOverview />
        <DepartmentsGrid />
        <PapersRepository />
        {isMarketplaceWalletEnabled && <MarketplacePreview />}
        {isMarketplaceWalletEnabled && <WalletPreview />}
        <PricingTable />
        <FAQAccordion />
        <ContactForm />
      </main>

      <MultiColumnFooter />
      <BackToTop />
    </div>
  );
}
