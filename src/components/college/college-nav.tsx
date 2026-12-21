"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Briefcase, MessageSquare, GraduationCap, Bell } from "lucide-react";

interface CollegeNavProps {
  collegeSlug: string;
}

export function CollegeNav({ collegeSlug }: CollegeNavProps) {
  const pathname = usePathname() ?? "";
  const base = `/c/${collegeSlug}`;

  const nav = [
    { label: "Library", href: `${base}/library`, icon: BookOpen },
    { label: "Marketplace", href: `${base}/marketplace`, icon: Briefcase },
    { label: "Chat", href: `${base}/chat`, icon: MessageSquare },
    { label: "Courses", href: `${base}/courses`, icon: GraduationCap },
    { label: "Updates", href: `${base}/updates`, icon: Bell },
  ];

  return (
    <>
      <nav aria-label="College navigation" className="ml-auto hidden md:flex items-center gap-1">
        {nav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-3 py-1.5 text-[14px] transition-colors ${
                active
                  ? "font-semibold text-[#1d4ed8]"
                  : "font-normal text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Mobile bottom nav inside /c/[collegeSlug]/ routes */}
      <nav
        aria-label="Mobile college navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#e2e8f0] bg-white px-2 py-1"
      >
        <div className="flex items-center justify-around">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 px-2 text-[12px] font-medium ${
                  active ? "text-[#1d4ed8]" : "text-[#475569]"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
