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
    let pos = target;     // the glide's own position: scrollLeft is rounded to whole pixels
    let written = target; // what the glide last put in scrollLeft, read back
    let raf = 0;

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const glide = () => {
      // Something else scrolled the strip (trackpad swipe, touch, keyboard): let it win.
      if (Math.abs(el.scrollLeft - written) > 2) { target = pos = el.scrollLeft; raf = 0; return; }
      pos += (target - pos) * EASE;
      if (Math.abs(target - pos) < 0.5) pos = target;
      el.scrollLeft = pos;
      written = el.scrollLeft;
      raf = pos === target ? 0 : requestAnimationFrame(glide);
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) { stop(); return; } // sideways already (trackpad): native
      const max = el.scrollWidth - el.clientWidth;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientWidth : 1; // lines, pages
      if (!raf) target = pos = written = el.scrollLeft;
      const next = Math.max(0, Math.min(max, target + e.deltaY * unit));
      if (next === target) return; // at an end: let the page have the wheel
      e.preventDefault();
      target = next;
      if (reduce.matches) { el.scrollLeft = target; stop(); return; }
      if (!raf) raf = requestAnimationFrame(glide);
    };

    const onGrab = () => stop(); // touch or a click on the strip ends any glide
    el.addEventListener("pointerdown", onGrab);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onGrab);
      stop();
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
