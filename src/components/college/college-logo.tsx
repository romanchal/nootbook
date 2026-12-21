import React from "react";

interface CollegeLogoProps {
  name: string;
  slug: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getCollegeMonogram(name: string, slug: string): string {
  const cleanSlug = slug.trim().toUpperCase();
  if (cleanSlug === "PBCOE") return "PB";
  if (cleanSlug.includes("-")) {
    const firstPart = cleanSlug.split("-")[0];
    if (firstPart.length >= 2 && firstPart.length <= 4) {
      return firstPart.slice(0, 3);
    }
  }

  const stopWords = new Set(["OF", "AND", "THE", "IN", "FOR", "AT", "COLLEGE", "INSTITUTE", "UNIVERSITY"]);
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const significant = words.filter((w) => !stopWords.has(w.toUpperCase()));
  const source = significant.length >= 2 ? significant : words;

  if (source.length >= 2) {
    return `${source[0][0]}${source[1][0]}`.toUpperCase();
  }
  if (source.length === 1 && source[0].length >= 2) {
    return source[0].slice(0, 2).toUpperCase();
  }
  return cleanSlug.slice(0, 2) || "NB";
}

/**
 * Institutional SVG crest emblem uniquely derived for each college.
 * Uses crisp hairline shield geometry + college monogram.
 */
export function CollegeLogo({
  name,
  slug,
  size = "md",
  className = "",
}: CollegeLogoProps) {
  const monogram = getCollegeMonogram(name, slug);
  const isPbcoe = slug.trim().toLowerCase() === "pbcoe";

  const dims =
    size === "sm"
      ? "h-8 w-8 rounded-[8px]"
      : size === "lg"
        ? "h-12 w-12 rounded-[10px]"
        : "h-10 w-10 rounded-[10px]";

  const svgSize = size === "sm" ? 20 : size === "lg" ? 30 : 24;

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center border border-[#e2e8f0] bg-[#f8fafc] ${dims} ${className}`}
      aria-hidden="true"
    >
      <svg
        width={svgSize}
        height={svgSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Institutional Shield Outline */}
        <path
          d="M6 5.5C6 4.67157 6.67157 4 7.5 4H24.5C25.3284 4 26 4.67157 26 5.5V15.5C26 21.8 20.8 26.2 16 28C11.2 26.2 6 21.8 6 15.5V5.5Z"
          fill="#FFFFFF"
          stroke={isPbcoe ? "#1d4ed8" : "#0f172a"}
          strokeWidth="1.5"
        />
        {/* Inner Top Crest Rule */}
        <path
          d="M9.5 8.5H22.5"
          stroke="#cbd5e1"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Monogram Letters */}
        <text
          x="16"
          y="19.5"
          textAnchor="middle"
          fill={isPbcoe ? "#1d4ed8" : "#0f172a"}
          fontSize={monogram.length > 2 ? "7.5" : "9"}
          fontWeight="700"
          fontFamily="var(--font-heading), 'Plus Jakarta Sans', sans-serif"
          letterSpacing="-0.02em"
        >
          {monogram}
        </text>
        {/* Subtle Base Academic Book Accent */}
        <path
          d="M11.5 22.8C13.2 22.2 14.7 22.3 16 23C17.3 22.3 18.8 22.2 20.5 22.8"
          stroke="#475569"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
