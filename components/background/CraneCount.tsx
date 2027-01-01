"use client";

import { useEffect, useState } from "react";
import { CRANE_SPAWN_EVENT } from "./GrainCraneTrail";

const GOAL = 1000;

/** "0 / 1000 cranes": counts the cranes the cursor trail has made on this visit, up to 1000. */
export function CraneCount({ className = "" }: { className?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const onSpawn = () => setCount((n) => Math.min(GOAL, n + 1));
    window.addEventListener(CRANE_SPAWN_EVENT, onSpawn);
    return () => window.removeEventListener(CRANE_SPAWN_EVENT, onSpawn);
  }, []);

  return (
    <p className={className}>
      {count} / {GOAL} cranes
    </p>
  );
}
