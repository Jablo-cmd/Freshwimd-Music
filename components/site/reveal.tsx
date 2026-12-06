"use client";

import { useEffect, useRef } from "react";

/**
 * Subtle fade-and-rise on first scroll into view. Plain CSS transition + one IntersectionObserver, so no animation
 * library ships to the browser. Styles live in globals.css (.reveal / .reveal-in); reduced-motion and no-JS users see
 * the content immediately.
 */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { el.classList.add("reveal-in"); return; }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) { el.classList.add("reveal-in"); io.disconnect(); }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal${className ? ` ${className}` : ""}`} style={delay ? { transitionDelay: `${delay}s` } : undefined}>
      {children}
    </div>
  );
}
