"use client";

import { useEffect, useRef } from "react";

/**
 * Cursor trail of tiny origami cranes made of pixel-dither grains.
 * Plain flat background; nothing happens until the pointer moves.
 * Shapes come from public/crane-grain-masks.json (rasterized from the Blender crane).
 * Ported as provided from the handoff pack; approved numbers are in the background spec.
 */

type MaskShape = { name: string; w: number; h: number; cells: number[] };
type Cell = { x: number; y: number; c: number; lv: number; r: number; r2: number };
type Crane = {
  x: number; y: number; vx: number; vy: number; rot: number;
  si: number; flip: 1 | -1; pitch: number; t: number;
};

const SHADES = [150, 196, 236]; // dark, mid, light facet
const LIFE = 200;               // frames at 60fps (~3.3s)
const MAX_ALIVE = 56;
const SPAWN_EVERY_PX = 26;

/** Fired on window each time a crane spawns (the landing page's crane counter listens). */
export const CRANE_SPAWN_EVENT = "crane-trail:spawn";

function prepShape(s: MaskShape): Cell[] {
  const w2 = s.w + 2, h2 = s.h + 2;
  const present = new Float32Array(w2 * h2);
  const level = new Uint8Array(w2 * h2);
  for (let i = 0; i < s.cells.length; i += 3) {
    const k = (s.cells[i + 1] + 1) * w2 + s.cells[i] + 1;
    present[k] = 1;
    level[k] = s.cells[i + 2];
  }
  const cells: Cell[] = [];
  for (let y = 0; y < h2; y++) {
    for (let x = 0; x < w2; x++) {
      let sum = 0, wt = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= w2 || yy >= h2) continue;
          const k = (dx === 0 ? 2 : 1) * (dy === 0 ? 2 : 1);
          sum += present[yy * w2 + xx] * k;
          wt += k;
        }
      }
      const c = sum / wt;
      if (c < 0.12) continue; // soft halo: edge cells get a lower chance to show
      cells.push({
        x: x - w2 / 2, y: y - h2 / 2, c: Math.min(1, c * 1.2),
        lv: level[y * w2 + x] || 1, r: Math.random(), r2: Math.random(),
      });
    }
  }
  return cells;
}

export default function GrainCraneTrail({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return; // no trail at all under reduced motion

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, raf = 0, running = true;
    let shapes: Cell[][] = [];
    let cranes: Crane[] = [];
    let lastX = -1e4, lastY = -1e4;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (x: number, y: number) => {
      if (!shapes.length) return;
      const flip: 1 | -1 = Math.random() < 0.5 ? -1 : 1;
      cranes.push({
        x, y, si: Math.floor(Math.random() * shapes.length), flip,
        vx: flip * (0.16 + Math.random() * 0.24), // drift in the direction it faces
        vy: -0.08 - Math.random() * 0.16,
        rot: (Math.random() - 0.5) * 0.5,
        pitch: 0.78 + Math.random() * 0.4,       // px per mask cell, so a crane is ~30-46px wide
        t: 0,
      });
      if (cranes.length > MAX_ALIVE) cranes.shift();
      window.dispatchEvent(new Event(CRANE_SPAWN_EVENT));
    };

    const frame = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h); // transparent: the page supplies the flat background
      cranes = cranes.filter((c) => c.t < LIFE);
      for (const c of cranes) {
        c.t++; c.x += c.vx; c.y += c.vy;
        const u = c.t / LIFE;
        const p = u < 0.3 ? u / 0.3 : u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45; // form, hold, dissolve
        const cs = Math.cos(c.rot), sn = Math.sin(c.rot);
        const cells = shapes[c.si];
        const grain = Math.max(1 / dpr, c.pitch * 0.95);
        for (const q of cells) {
          const local = Math.max(0, Math.min(1, (p - q.r * 0.5) / 0.5));
          if (local <= 0 || q.r2 > q.c * local) continue;
          const scatter = (1 - local) * c.pitch * 3;
          const lx = c.flip * q.x * c.pitch + (q.r2 - 0.5) * scatter;
          const ly = q.y * c.pitch + (q.r - 0.5) * scatter;
          const X = c.x + lx * cs - ly * sn, Y = c.y + lx * sn + ly * cs;
          const g = SHADES[q.lv] - 6 + Math.floor((Math.random() - 0.5) * 44);
          ctx.fillStyle = `rgb(${g},${g},${g - 4})`;
          ctx.fillRect(Math.round(X * dpr) / dpr, Math.round(Y * dpr) / dpr, grain, grain);
        }
      }
      raf = requestAnimationFrame(frame);
    };

    const move = (clientX: number, clientY: number) => {
      const r = canvas.getBoundingClientRect();
      const x = clientX - r.left, y = clientY - r.top;
      if (Math.hypot(x - lastX, y - lastY) > SPAWN_EVERY_PX) {
        lastX = x; lastY = y; spawn(x, y);
      }
    };
    const onPointer = (e: PointerEvent) => move(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => { const t = e.touches[0]; if (t) move(t.clientX, t.clientY); };
    const onVisibility = () => {
      running = !document.hidden;
      if (running) raf = requestAnimationFrame(frame); else cancelAnimationFrame(raf);
    };

    fetch("/crane-grain-masks.json")
      .then((r) => r.json())
      .then((data: { shapes: MaskShape[] }) => {
        shapes = data.shapes.map(prepShape);
        resize();
        raf = requestAnimationFrame(frame);
      });

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchmove", onTouch);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Sits behind the hero. pointer-events none: listeners are on window.
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 h-full w-full ${className}`}
      style={{ background: "transparent" }}
    />
  );
}
