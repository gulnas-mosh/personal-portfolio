"use client";

import { useEffect, useState } from "react";
import { FLOCK_EVENT } from "./GrainCraneTrail";

/** "12 cranes / best 40": the flock's size right now and the biggest it got on this visit. */
export function CraneCount({ className = "" }: { className?: string }) {
  const [size, setSize] = useState(0);
  const [best, setBest] = useState(0);

  useEffect(() => {
    const onFlock = (e: Event) => {
      const n = (e as CustomEvent<number>).detail;
      setSize(n);
      setBest((b) => Math.max(b, n));
    };
    window.addEventListener(FLOCK_EVENT, onFlock);
    return () => window.removeEventListener(FLOCK_EVENT, onFlock);
  }, []);

  return (
    <p className={className}>
      {size} {size === 1 ? "crane" : "cranes"} / best {best}
    </p>
  );
}
