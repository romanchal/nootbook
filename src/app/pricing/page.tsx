import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function PricingPage() {
  const tiers = [
    {
      name: "Student Access",
      price: "Free",
      description: "Full access to department syllabi, term papers, assignments, and PYQ archives.",
      badge: "ACTIVE",
    },
    {
      name: "Peer Marketplace",
      price: "10% fee",
      description: "Escrow-protected peer task collaboration with transparent ledger tracking.",
      badge: "CAMPUS",
    },
    {
      name: "Institution Plan",
      price: "Custom",
      description: "Dedicated multi-department repository for autonomous engineering colleges.",
      badge: "COLLEGE",
    },
  ];

  return (
    <div className="hermes-light min-h-screen flex flex-col bg-white text-[#0f172a] font-sans">
      <header className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="font-heading text-[16px] font-bold text-[#0f172a]">
            Nootbook
          </Link>
          <Link href="/login">
            <Button size="sm">Sign in</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12 space-y-8">
        <div className="space-y-4 max-w-2xl">
          <Link href="/" className="text-[14px] text-[#1d4ed8] hover:underline">
            ← Back to colleges
          </Link>
          <h1 className="font-heading text-[32px] font-bold leading-tight text-[#0f172a]">
            Pricing
          </h1>
          <p className="text-[14px] leading-[1.5] text-[#475569]">
            Academic paper access is free for enrolled students across participating campuses.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className="flex flex-col justify-between gap-4 rounded-[12px] border border-[#e2e8f0] bg-white p-6"
            >
              <div className="space-y-3">
                <Badge variant="secondary">{tier.badge}</Badge>
                <h2 className="font-heading text-[16px] font-semibold text-[#0f172a]">
                  {tier.name}
                </h2>
                <p className="font-heading text-[20px] font-bold text-[#0f172a]">
                  {tier.price}
                </p>
                <p className="text-[14px] leading-[1.5] text-[#475569]">
                  {tier.description}
                </p>
              </div>
              <Link href="/login">
                <Button variant="outline" className="w-full">
                  Get started
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
