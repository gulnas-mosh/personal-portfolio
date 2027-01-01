"use client";

import { useEffect, useRef } from "react";

/**
 * Landing-page flock of tiny origami cranes made of pixel grains.
 * Nothing shows until the pointer moves. Moving spawns cranes (they form out of scattered
 * grains) that join a flock streaming along behind the cursor. When the pointer rests,
 * birds peel off one by one and dissolve back into grains, so the screen empties again.
 * Shapes come from public/crane-grain-masks.json (rasterized from the Blender crane).
 */

type MaskShape = { name: string; w: number; h: number; cells: number[] };
type Cell = {
  ix: number; iy: number;   // integer grid position inside the padded mask
  on: boolean;              // part of the crane (false: soft halo, only shown while forming)
  c: number;                // blurred coverage, drives the dither while forming
  tone: number;             // index into TONES: fixed per grain, so formed cranes don't shimmer
  r: number; r2: number;    // per-grain randoms for delay and scatter
};
type Shape = { w: number; h: number; cells: Cell[]; sprite: HTMLCanvasElement | null };
type Bird = {
  x: number; y: number; vx: number; vy: number;
  shape: number; flip: 1 | -1; tilt: number;
  jx: number; jy: number; phase: number;      // small personal offset from its slot, and wobble
  born: number; leftAt: number;                // frame numbers; leftAt -1 while in the flock
};

const SHADES = [118, 186, 238];   // dark, mid, light facet: more contrast than the first trail
const NOISE = 8;                  // +/- grey per grain, fixed (was +/-22 redrawn every frame)
const FORM = 30;                  // frames to form from grains (0.5s)
const DISSOLVE = 60;              // frames to dissolve when leaving (1s)
const SPAWN_EVERY_PX = 48;
const MAX_FLOCK = 60;             // past this, the oldest bird leaves to make room
const IDLE_MS = 1500;             // rest this long and the flock starts to leave...
const PEEL_MS = 2500;             // ...and is gone this much later
// Formation: five streams trailing behind the cursor, filled middle first, a bird every ROW_GAP.
const STREAMS = [0, -1, 1, -2, 2];
const LANE_GAP = 46;              // px between streams
const ROW_GAP = 42;               // px between birds in a stream (a crane is ~39px wide)
const LEAD = 40;                  // px between the cursor and the first bird
const SPACE = 34;                 // birds closer than this push apart

/** Fired on window with the flock size (detail: number) whenever it changes. */
export const FLOCK_EVENT = "crane-trail:flock";

const TONES: number[] = [];
const toneIndex = (g: number) => {
  let i = TONES.indexOf(g);
  if (i < 0) { TONES.push(g); i = TONES.length - 1; }
  return i;
};

function prepShape(s: MaskShape): Shape {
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
      const on = present[y * w2 + x] === 1;
      if (!on && c < 0.12) continue;
      const g = SHADES[level[y * w2 + x] || 1] + Math.round(((Math.random() - 0.5) * 2 * NOISE) / 4) * 4;
      cells.push({ ix: x, iy: y, on, c: Math.min(1, c * 1.2), tone: toneIndex(g), r: Math.random(), r2: Math.random() });
    }
  }
  return { w: w2, h: h2, cells, sprite: null };
}

/** A formed crane drawn once on a whole-device-pixel grid, so it stays crisp. */
function makeSprite(s: Shape, px: number) {
  const cv = document.createElement("canvas");
  cv.width = s.w * px; cv.height = s.h * px;
  const g = cv.getContext("2d");
  if (!g) return null;
  for (const q of s.cells) {
    if (!q.on) continue;
    const v = TONES[q.tone];
    g.fillStyle = `rgb(${v},${v},${v - 4})`;
    g.fillRect(q.ix * px, q.iy * px, px, px);
  }
  return cv;
}

export default function GrainCraneTrail({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // no flock at all

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1, px = 1, cell = 1; // px: device pixels per grain; cell: the same in CSS px
    let raf = 0, looping = false, visible = !document.hidden;
    let shapes: Shape[] = [];
    let birds: Bird[] = [];
    let frameNo = 0;
    let curX = -1e4, curY = -1e4, lastX = -1e4, lastY = -1e4;
    let dirX = 1, dirY = 0;         // smoothed direction the cursor travels; the flock trails opposite
    let lastMove = 0, peelEvery = 0, nextPeel = 0;
    let reported = -1;
    const buckets: number[][] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      px = Math.max(1, Math.round(dpr));
      cell = px / dpr;
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      for (const s of shapes) s.sprite = makeSprite(s, px);
    };

    const report = () => {
      let n = 0;
      for (const b of birds) if (b.leftAt < 0) n++;
      if (n !== reported) {
        reported = n;
        window.dispatchEvent(new CustomEvent(FLOCK_EVENT, { detail: n }));
      }
    };

    const leave = (b: Bird) => {
      b.leftAt = frameNo;
      // scatter outward from the cursor and up, in the direction it already flies
      const ax = b.x - curX, ay = b.y - curY, d = Math.hypot(ax, ay) || 1;
      b.vx += (ax / d) * (1 + Math.random() * 1.5);
      b.vy += (ay / d) * (1 + Math.random() * 1.5) - 1;
    };

    const spawn = (x: number, y: number) => {
      if (!shapes.length) return;
      const flock = birds.filter((b) => b.leftAt < 0);
      if (flock.length >= MAX_FLOCK) leave(flock[0]);
      birds.push({
        x, y, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2,
        shape: Math.floor(Math.random() * shapes.length), flip: Math.random() < 0.5 ? -1 : 1, tilt: 0,
        jx: (Math.random() - 0.5) * 30, jy: (Math.random() - 0.5) * 30,
        phase: Math.random() * Math.PI * 2,
        born: frameNo, leftAt: -1,
      });
    };

    const drawGrains = (b: Bird, p: number) => {
      const s = shapes[b.shape];
      const cs = Math.cos(b.tilt), sn = Math.sin(b.tilt);
      for (const q of s.cells) {
        const local = Math.max(0, Math.min(1, (p - q.r * 0.5) / 0.5));
        if (local <= 0) continue;
        const show = q.on ? local : q.c * local * (1 - p);
        if (q.r2 > show) continue;
        const scatter = (1 - local) * cell * 4;
        const lx = b.flip * (q.ix - s.w / 2) * cell + (q.r2 - 0.5) * scatter;
        const ly = (q.iy - s.h / 2) * cell + (q.r - 0.5) * scatter;
        const X = Math.round((b.x + lx * cs - ly * sn) * dpr);
        const Y = Math.round((b.y + lx * sn + ly * cs) * dpr);
        (buckets[q.tone] ??= []).push(X, Y);
      }
    };

    const frame = () => {
      if (!looping) return;
      frameNo++;
      const now = performance.now();

      // Resting pointer: birds leave one at a time, the whole flock within PEEL_MS.
      const flockNow = birds.filter((b) => b.leftAt < 0);
      if (flockNow.length && now - lastMove > IDLE_MS) {
        if (!peelEvery) { peelEvery = PEEL_MS / flockNow.length; nextPeel = now; }
        while (now >= nextPeel) {
          const stay = birds.filter((b) => b.leftAt < 0);
          if (!stay.length) break;
          leave(stay[Math.floor(Math.random() * stay.length)]);
          nextPeel += peelEvery;
        }
      }

      // Move: every flock bird has a slot in the formation behind the cursor (oldest birds
      // nearest the cursor) and eases toward it; the springy lag makes streams curve on turns.
      let k = 0;
      const px0 = -dirY, py0 = dirX; // across the direction of travel
      for (const b of birds) {
        if (b.leftAt >= 0) {
          b.vx *= 0.985; b.vy = b.vy * 0.985 - 0.02;
          continue;
        }
        const lane = STREAMS[k % STREAMS.length], row = Math.floor(k / STREAMS.length);
        k++;
        const back = LEAD + row * ROW_GAP + Math.abs(lane) * ROW_GAP * 0.5; // a loose V
        const wob = frameNo * 0.025 + b.phase;
        const tx = curX - dirX * back + px0 * lane * LANE_GAP + b.jx + Math.sin(wob) * 9;
        const ty = curY - dirY * back + py0 * lane * LANE_GAP + b.jy + Math.cos(wob * 1.3) * 8;
        b.vx = (b.vx + (tx - b.x) * 0.018) * 0.88;
        b.vy = (b.vy + (ty - b.y) * 0.018) * 0.88;
      }
      // Keep a little space between flock members.
      for (let i = 0; i < birds.length; i++) {
        const a = birds[i];
        if (a.leftAt >= 0) continue;
        for (let j = i + 1; j < birds.length; j++) {
          const c = birds[j];
          if (c.leftAt >= 0) continue;
          const ex = c.x - a.x, ey = c.y - a.y, d = Math.hypot(ex, ey);
          if (d > 0 && d < SPACE) {
            const f = (1 - d / SPACE) * 0.5;
            a.vx -= (ex / d) * f; a.vy -= (ey / d) * f;
            c.vx += (ex / d) * f; c.vy += (ey / d) * f;
          }
        }
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const k of buckets) if (k) k.length = 0;

      birds = birds.filter((b) => b.leftAt < 0 || frameNo - b.leftAt < DISSOLVE);
      for (const b of birds) {
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > 14) { b.vx *= 14 / sp; b.vy *= 14 / sp; }
        b.x += b.vx; b.y += b.vy;
        if (b.leftAt < 0) b.flip = dirX >= 0 ? 1 : -1; // the flock faces the way the cursor goes
        else if (b.vx > 0.35) b.flip = 1; else if (b.vx < -0.35) b.flip = -1;
        const aim = b.flip * Math.atan2(b.vy, Math.abs(b.vx) + 0.6) * 0.6;
        b.tilt += (Math.max(-0.45, Math.min(0.45, aim)) - b.tilt) * 0.12;

        const p = b.leftAt >= 0
          ? 1 - (frameNo - b.leftAt) / DISSOLVE
          : Math.min(1, (frameNo - b.born) / FORM);
        const s = shapes[b.shape];
        if (p >= 1 && s.sprite) {
          const W = s.w * cell, H = s.h * cell;
          ctx.setTransform(dpr, 0, 0, dpr, Math.round(b.x * dpr), Math.round(b.y * dpr));
          ctx.rotate(b.tilt);
          ctx.scale(b.flip, 1);
          ctx.drawImage(s.sprite, -W / 2, -H / 2, W, H);
        } else {
          drawGrains(b, Math.max(0, p));
        }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      buckets.forEach((k, tone) => {
        if (!k || !k.length) return;
        const v = TONES[tone];
        ctx.fillStyle = `rgb(${v},${v},${v - 4})`;
        ctx.beginPath();
        for (let i = 0; i < k.length; i += 2) ctx.rect(k[i], k[i + 1], px, px);
        ctx.fill();
      });

      report();
      if (!birds.length) { looping = false; return; } // rest until the pointer moves
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (looping || !visible || !shapes.length) return;
      looping = true;
      raf = requestAnimationFrame(frame);
    };

    const move = (clientX: number, clientY: number) => {
      const r = canvas.getBoundingClientRect();
      const x = clientX - r.left, y = clientY - r.top;
      const mx = x - curX, my = y - curY, m = Math.hypot(mx, my);
      if (m > 2 && m < 400) { // smooth the heading so the formation turns, not snaps
        dirX += (mx / m - dirX) * 0.15; dirY += (my / m - dirY) * 0.15;
        const d = Math.hypot(dirX, dirY) || 1; dirX /= d; dirY /= d;
      }
      curX = x; curY = y;
      lastMove = performance.now(); peelEvery = 0;
      if (Math.hypot(curX - lastX, curY - lastY) > SPAWN_EVERY_PX) {
        lastX = curX; lastY = curY; spawn(curX, curY);
      }
      start();
    };
    const onPointer = (e: PointerEvent) => move(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => { const t = e.touches[0]; if (t) move(t.clientX, t.clientY); };
    const rest = () => { lastMove = performance.now() - IDLE_MS; }; // pointer left: start leaving now
    const onOut = (e: PointerEvent) => { if (!e.relatedTarget) rest(); };
    const onVisibility = () => {
      visible = !document.hidden;
      if (visible) start(); else { looping = false; cancelAnimationFrame(raf); }
    };

    let alive = true;
    fetch("/crane-grain-masks.json")
      .then((r) => r.json())
      .then((data: { shapes: MaskShape[] }) => {
        if (!alive) return;
        shapes = data.shapes.map(prepShape);
        resize();
      })
      .catch(() => {}); // no shapes, no flock: the page is complete without it

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", rest, { passive: true });
    window.addEventListener("pointerout", onOut);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      alive = false;
      looping = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", rest);
      window.removeEventListener("pointerout", onOut);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Sits behind the hero. pointer-events none: listeners are on window.
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 h-full w-full ${className}`}
    />
  );
}
