"use client";

import { useEffect, useRef, type ReactNode } from "react";

const EASE = 0.12; // share of the remaining distance covered each frame: lower is floatier

/**
 * Horizontal row of project cards, scrolled freely (no snapping). Trackpads and touch scroll it
 * natively; a plain mouse wheel scrolls it sideways, eased so it glides to a stop instead of
 * jumping. Tab moves card to card as usual.
 * pt-2 leaves room for the focus ring, which the scroll container would otherwise clip.
 */
export function ProjectStrip({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let target = el.scrollLeft;
    let raf = 0;

    const glide = () => {
      const d = target - el.scrollLeft;
      if (Math.abs(d) < 0.5) { el.scrollLeft = target; raf = 0; return; }
      el.scrollLeft += d * EASE;
      raf = requestAnimationFrame(glide);
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return; // already sideways (trackpad): native
      const max = el.scrollWidth - el.clientWidth;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientWidth : 1; // lines, pages
      const from = raf ? target : el.scrollLeft;
      const next = Math.max(0, Math.min(max, from + e.deltaY * unit));
      if (next === from) return; // at an end: let the page have the wheel
      e.preventDefault();
      target = next;
      if (reduce.matches) { el.scrollLeft = target; return; }
      if (!raf) raf = requestAnimationFrame(glide);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <ul
      ref={ref}
      className="no-scrollbar flex min-h-0 flex-1 gap-gutter overflow-x-auto overscroll-x-contain px-pad pt-2"
    >
      {children}
    </ul>
  );
}
