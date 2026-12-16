"use client";

import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 360);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top of page"
      className="fixed bottom-6 right-6 z-40 flex h-10 w-10 items-center justify-center rounded-[var(--radius-inner)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-[var(--shadow-elevated)] transition-colors hover:bg-[var(--bg-surface-active)] cursor-pointer"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
