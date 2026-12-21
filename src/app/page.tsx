import Link from "next/link";
import { Briefcase, BookOpen, Bell, MessageSquare, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { CollegeLogo } from "@/components/college/college-logo";

export const dynamic = "force-dynamic";

interface CollegeSummary {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  totalYears: number;
  departmentCount: number;
}

async function getHomepageColleges(): Promise<CollegeSummary[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("colleges")
      .select("id, name, slug, city, total_years, departments(count)")
      .eq("active", true)
      .order("name", { ascending: true });

    if (!error && data && data.length > 0) {
      return data.map((row: Record<string, unknown>) => {
        const deptAgg = row.departments as Array<{ count: number }> | undefined;
        return {
          id: String(row.id),
          name: String(row.name),
          slug: String(row.slug),
          city: row.city ? String(row.city) : "Nagpur",
          totalYears: typeof row.total_years === "number" ? row.total_years : 4,
          departmentCount: deptAgg?.[0]?.count ?? 6,
        };
      });
    }
  } catch {
    // Fall back to Prisma catalog read when Supabase REST is unavailable locally
  }

  const rows = await db.college.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { departments: true },
      },
    },
  });

  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    city: c.city,
    totalYears: c.totalYears,
    departmentCount: c._count.departments,
  }));
}

export default async function HomePage() {
  const colleges = await getHomepageColleges();
  const primarySlug = colleges[0]?.slug ?? "pbcoe";

  const features = [
    {
      title: "Marketplace",
      description: "Peer assignment help and verified note exchange.",
      href: `/c/${primarySlug}/marketplace`,
      cta: "Open marketplace",
      icon: Briefcase,
    },
    {
      title: "Courses",
      description: "Branch syllabus maps and semester subject outlines.",
      href: `/c/${primarySlug}/courses`,
      cta: "Browse courses",
      icon: BookOpen,
    },
    {
      title: "Updates",
      description: "Official timetable notices and exam department circulars.",
      href: `/c/${primarySlug}/updates`,
      cta: "Read updates",
      icon: Bell,
    },
  ];

  return (
    <div className="hermes-light min-h-screen flex flex-col bg-white text-[#0f172a] font-sans">
      {/* Top Navigation: max 5 items + logo + 1 CTA */}
      <header className="sticky top-0 z-40 border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6">
          <Link href="/" className="font-heading text-[16px] font-bold tracking-tight text-[#0f172a]">
            Nootbook
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-[14px] text-[#475569]">
            <Link href="#colleges" className="hover:text-[#1d4ed8] transition-colors">
              Colleges
            </Link>
            <Link href={`/c/${primarySlug}/library`} className="hover:text-[#1d4ed8] transition-colors">
              Library
            </Link>
            <Link href="/about" className="hover:text-[#1d4ed8] transition-colors">
              About
            </Link>
            <Link href="/pricing" className="hover:text-[#1d4ed8] transition-colors">
              Pricing
            </Link>
            <Link href="/faq" className="hover:text-[#1d4ed8] transition-colors">
              FAQ
            </Link>
          </nav>

          <Link href="/login">
            <Button size="sm">Sign in</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Block 1: Above the fold — "Select your college" + 1 sentence + college cards */}
        <section id="colleges" className="py-16">
          <div className="mx-auto max-w-6xl px-6 space-y-6">
            <div className="space-y-4">
              <h1 className="font-heading text-[32px] font-bold leading-tight tracking-tight text-[#0f172a]">
                Select your college
              </h1>
              <p className="max-w-2xl text-[14px] leading-[1.5] text-[#475569]">
                Choose your engineering institution to access department syllabi, term papers, and semester examination archives.
              </p>
            </div>

            {colleges.length === 0 ? (
              <div className="rounded-[12px] border border-[#e2e8f0] bg-white p-6 text-[14px] text-[#475569]">
                No colleges have been published yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {colleges.map((college) => (
                  <Link
                    key={college.id}
                    href={`/c/${college.slug}/library`}
                    className="institutional-card institutional-card-interactive group flex h-full flex-col justify-between gap-4 p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                  >
                    <div className="flex items-start gap-3.5">
                      <CollegeLogo name={college.name} slug={college.slug} size="md" />
                      <div className="min-w-0 space-y-1">
                        <h2 className="font-heading text-[16px] font-semibold leading-snug text-[#0f172a] group-hover:text-[#1d4ed8] transition-colors">
                          {college.name}
                        </h2>
                        <p className="text-[14px] text-[#475569]">
                          {college.city || "Nagpur"}
                        </p>
                      </div>
                    </div>
                    <div className="institutional-card-footer flex items-center justify-between gap-2 text-[12px] font-medium text-[#475569]">
                      <span>
                        {college.departmentCount} departments · {college.totalYears} years
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#475569] group-hover:text-[#1d4ed8] transition-colors" strokeWidth={1.75} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Block 2: Three feature cards side-by-side */}
        <section className="border-y border-[#e2e8f0] bg-[#f8fafc] py-12">
          <div className="mx-auto max-w-6xl px-6 space-y-6">
            <h2 className="font-heading text-[20px] font-semibold text-[#0f172a]">
              Campus modules
            </h2>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {features.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="institutional-card institutional-card-interactive flex h-full flex-col justify-between gap-4 p-6"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#e2e8f0] bg-[#f8fafc]">
                          <Icon className="h-4 w-4 text-[#475569]" strokeWidth={1.75} />
                        </div>
                        <h3 className="font-heading text-[16px] font-semibold text-[#0f172a]">
                          {item.title}
                        </h3>
                      </div>
                      <p className="text-[14px] leading-[1.5] text-[#475569]">
                        {item.description}
                      </p>
                    </div>

                    <div className="institutional-card-footer">
                      <Link
                        href={item.href}
                        className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1d4ed8] hover:underline"
                      >
                        <span>{item.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Block 3: Single banner — "Official campus chat" + button */}
        <section className="py-12">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col gap-4 rounded-[12px] border border-[#e2e8f0] bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#475569]" strokeWidth={1.75} />
                <div className="space-y-1">
                  <h2 className="font-heading text-[16px] font-semibold text-[#0f172a]">
                    Official campus chat
                  </h2>
                  <p className="text-[14px] text-[#475569]">
                    Discuss semester syllabi, exam schedules, and department notices with peers.
                  </p>
                </div>
              </div>

              <Link href={`/c/${primarySlug}/chat`} className="shrink-0">
                <Button variant="outline">Open chat</Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Block 4: Minimal institutional footer */}
      <footer className="border-t border-[#e2e8f0] bg-[#f8fafc] py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 text-[14px] text-[#475569] sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] font-medium">
            Nootbook Academic Library · Indian Engineering Colleges
          </p>
          <nav aria-label="Footer links" className="flex flex-wrap items-center gap-6 text-[14px]">
            <Link href="/about" className="hover:text-[#1d4ed8] transition-colors">
              About
            </Link>
            <Link href="/pricing" className="hover:text-[#1d4ed8] transition-colors">
              Pricing
            </Link>
            <Link href="/faq" className="hover:text-[#1d4ed8] transition-colors">
              FAQ
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
