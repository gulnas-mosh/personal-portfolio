"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Horizontal, snapping row of project cards. Trackpads and touch scroll it directly; a plain
 * mouse wheel (vertical) moves one card per notch. Tab moves card to card as usual.
 * pt-2 leaves room for the focus ring, which the scroll container would otherwise clip.
 */
export function ProjectStrip({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let lockUntil = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return; // already sideways: let it scroll
      const dir = Math.sign(e.deltaY);
      const atEnd = dir > 0 ? el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 : el.scrollLeft <= 2;
      if (atEnd) return;
      e.preventDefault();
      const now = performance.now();
      if (now < lockUntil) return; // one card per flick, not one per wheel event
      lockUntil = now + 450;
      const card = el.querySelector("li");
      const step = card ? card.getBoundingClientRect().width : el.clientWidth;
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollBy({ left: dir * step, behavior: smooth ? "smooth" : "auto" });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <ul
      ref={ref}
      className="no-scrollbar flex min-h-0 flex-1 snap-x snap-mandatory scroll-px-pad gap-gutter overflow-x-auto overscroll-x-contain px-pad pt-2 motion-safe:scroll-smooth"
    >
      {children}
    </ul>
  );
}
