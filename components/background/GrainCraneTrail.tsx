"use client";

import { useEffect, useRef } from "react";

/**
 * Landing-page flock of tiny origami cranes made of pixel grains, after a hanging senbazuru:
 * cranes strung on loose, swaying strings at different depths and angles.
 * Nothing shows until the pointer moves. Moving spawns cranes (they form out of scattered
 * grains) that join the flock: the strings trail behind the cursor while it moves and, as it
 * slows, hang down with the group centered on the cursor. When the pointer rests, birds peel off one by one
 * and dissolve back into grains, so the screen empties again.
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
type Shape = { w: number; h: number; cells: Cell[]; sprites: Map<number, HTMLCanvasElement> };
type Str = { across: number; start: number; phase: number; amp: number }; // one hanging string
type Bird = {
  x: number; y: number; vx: number; vy: number;
  shape: number; depth: number; flip: 1 | -1; face: 1 | -1; rebel: boolean;
  tilt: number; baseTilt: number;
  str: number; gap: number; jx: number; phase: number; pull: number;
  born: number; leftAt: number;                // frame numbers; leftAt -1 while in the flock
};

const SHADES = [118, 186, 238];   // dark, mid, light facet
const NOISE = 8;                  // +/- grey per grain, fixed per grain
const FORM = 30;                  // frames to form from grains (0.5s)
const DISSOLVE = 60;              // frames to dissolve when leaving (1s)
const SPAWN_EVERY_PX = 48;
const MAX_FLOCK = 60;             // past this, the oldest bird leaves to make room
const IDLE_MS = 1500;             // rest this long and the flock starts to leave...
const PEEL_MS = 2500;             // ...and is gone this much later
const LEAD = 34;                  // px between the cursor and the top of the strings
const SPACE = 20;                 // birds closer than this push apart (some overlap is fine)
// Depth: far cranes are small and dim, near ones larger and bright. Weighted toward the middle.
const DEPTHS = [
  { scale: 0.55, alpha: 0.5 },
  { scale: 1, alpha: 0.82 },
  { scale: 1.45, alpha: 1 },
];
const pickDepth = () => { const r = Math.random(); return r < 0.28 ? 0 : r < 0.78 ? 1 : 2; };

/** Fired on window with the flock size (detail: number) whenever it changes. */
export const FLOCK_EVENT = "crane-trail:flock";

const TONES: number[] = [];
const toneIndex = (g: number) => {
  let i = TONES.indexOf(g);
  if (i < 0) { TONES.push(g); i = TONES.length - 1; }
  return i;
};
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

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
  return { w: w2, h: h2, cells, sprites: new Map() };
}

/** A formed crane drawn once on a whole-device-pixel grid (px device pixels per grain), so it stays crisp. */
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

/** Strings spaced unevenly across the flock, each starting a little lower or higher. */
function makeStrings(): Str[] {
  const base = [-100, -62, -28, 6, 40, 76, 108];
  return base.map((a) => ({ across: a + rnd(-10, 10), start: rnd(0, 56), phase: rnd(0, Math.PI * 2), amp: rnd(7, 18) }));
}

export default function GrainCraneTrail({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // no flock at all

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    let raf = 0, looping = false, visible = !document.hidden;
    let shapes: Shape[] = [];
    let birds: Bird[] = [];
    const strings = makeStrings();
    let frameNo = 0;
    let curX = -1e4, curY = -1e4, lastX = -1e4, lastY = -1e4;
    let dirX = 1, dirY = 0;         // smoothed direction the cursor travels
    let motion = 0;                 // 0 resting .. 1 moving fast: strings trail behind vs hang down
    let lastMove = 0, peelEvery = 0, nextPeel = 0;
    let reported = -1;
    // grains of birds that are forming or dissolving: [depth][tone] -> x, y, size (device px)
    const buckets: number[][][] = DEPTHS.map(() => []);

    const pxFor = (depth: number) => Math.max(1, Math.round(DEPTHS[depth].scale * dpr));

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      for (const s of shapes) {
        s.sprites.clear();
        for (let d = 0; d < DEPTHS.length; d++) {
          const px = pxFor(d);
          if (!s.sprites.has(px)) { const sp = makeSprite(s, px); if (sp) s.sprites.set(px, sp); }
        }
      }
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
      // drift outward from the cursor and up
      const ax = b.x - curX, ay = b.y - curY, d = Math.hypot(ax, ay) || 1;
      b.vx += (ax / d) * rnd(1, 2.5);
      b.vy += (ay / d) * rnd(1, 2.5) - 1;
    };

    const spawn = (x: number, y: number) => {
      if (!shapes.length) return;
      const flock = birds.filter((b) => b.leftAt < 0);
      if (flock.length >= MAX_FLOCK) leave(flock[0]);
      // join the emptiest of two random strings, so strings fill unevenly but none stays bare
      const count = (i: number) => flock.filter((b) => b.str === i).length;
      const a = Math.floor(Math.random() * strings.length), c = Math.floor(Math.random() * strings.length);
      const face: 1 | -1 = Math.random() < 0.5 ? -1 : 1;
      birds.push({
        x, y, vx: rnd(-1, 1), vy: rnd(-1, 1),
        shape: Math.floor(Math.random() * shapes.length), depth: pickDepth(),
        flip: face, face, rebel: Math.random() < 0.22,
        tilt: 0, baseTilt: rnd(-0.5, 0.5),
        str: count(a) <= count(c) ? a : c, gap: rnd(20, 40), jx: rnd(-9, 9),
        phase: rnd(0, Math.PI * 2), pull: rnd(0.01, 0.022),
        born: frameNo, leftAt: -1,
      });
    };

    const drawGrains = (b: Bird, p: number) => {
      const s = shapes[b.shape];
      const px = pxFor(b.depth), cell = px / dpr;
      const cs = Math.cos(b.tilt), sn = Math.sin(b.tilt);
      const out = buckets[b.depth];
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
        (out[q.tone] ??= []).push(X, Y, px);
      }
    };

    const frame = () => {
      if (!looping) return;
      frameNo++;
      const now = performance.now();
      motion *= 0.96; // settles in about half a second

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

      // Where the strings run: behind the cursor while it moves, straight down when it rests.
      let tx0 = -dirX * motion, ty0 = -dirY * motion + (1 - motion);
      const tl = Math.hypot(tx0, ty0) || 1; tx0 /= tl; ty0 /= tl;
      const ax0 = -ty0, ay0 = tx0; // across the strings

      // Each bird sits on its string below the birds that joined it earlier.
      const along = strings.map((s) => s.start);
      const slots: { b: Bird; x: number; y: number }[] = [];
      let sx = 0, sy = 0;
      for (const b of birds) {
        if (b.leftAt >= 0) { b.vx *= 0.985; b.vy = b.vy * 0.985 - 0.02; continue; }
        const st = strings[b.str];
        const a = along[b.str]; along[b.str] += b.gap;
        const fan = 1 + a / 420; // strings spread apart further down, like the photo
        const sway = Math.sin(a * 0.018 + frameNo * 0.02 + st.phase) * st.amp;
        const across = st.across * fan + sway + b.jx;
        const back = LEAD + a;
        const x = curX + tx0 * back + ax0 * across, y = curY + ty0 * back + ay0 * across;
        slots.push({ b, x, y }); sx += x; sy += y;
      }
      // While moving the group trails behind the cursor; as it slows, the whole group slides so
      // its middle sits on the cursor (rest on the G and the flock gathers on the G, behind it).
      const rest = 1 - motion;
      const shiftX = slots.length ? (curX - sx / slots.length) * rest : 0;
      const shiftY = slots.length ? (curY - sy / slots.length) * rest : 0;
      for (const { b, x, y } of slots) {
        b.vx = (b.vx + (x + shiftX - b.x) * b.pull) * 0.88;
        b.vy = (b.vy + (y + shiftY - b.y) * b.pull) * 0.88;
      }
      for (let i = 0; i < birds.length; i++) {
        const a = birds[i];
        if (a.leftAt >= 0) continue;
        for (let j = i + 1; j < birds.length; j++) {
          const c = birds[j];
          if (c.leftAt >= 0 || c.depth !== a.depth) continue; // different depths may overlap
          const ex = c.x - a.x, ey = c.y - a.y, d = Math.hypot(ex, ey);
          if (d > 0 && d < SPACE) {
            const f = (1 - d / SPACE) * 0.4;
            a.vx -= (ex / d) * f; a.vy -= (ey / d) * f;
            c.vx += (ex / d) * f; c.vy += (ey / d) * f;
          }
        }
      }

      birds = birds.filter((b) => b.leftAt < 0 || frameNo - b.leftAt < DISSOLVE);
      for (const b of birds) {
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > 14) { b.vx *= 14 / sp; b.vy *= 14 / sp; }
        b.x += b.vx; b.y += b.vy;
        // Facing: most follow the cursor while it moves; at rest each turns its own way.
        if (b.leftAt >= 0) { if (b.vx > 0.35) b.flip = 1; else if (b.vx < -0.35) b.flip = -1; }
        else if (motion > 0.35 && !b.rebel) b.flip = dirX >= 0 ? 1 : -1;
        else if (motion < 0.15) b.flip = b.face;
        const aim = b.flip * Math.atan2(b.vy, Math.abs(b.vx) + 0.6) * 0.5;
        const want = b.baseTilt + Math.sin(frameNo * 0.02 + b.phase) * 0.14 + aim;
        b.tilt += (Math.max(-0.8, Math.min(0.8, want)) - b.tilt) * 0.08;
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const layer of buckets) for (const k of layer) if (k) k.length = 0;

      // Far birds first, near birds on top.
      for (let d = 0; d < DEPTHS.length; d++) {
        const px = pxFor(d), cell = px / dpr;
        ctx.globalAlpha = DEPTHS[d].alpha;
        for (const b of birds) {
          if (b.depth !== d) continue;
          const p = b.leftAt >= 0 ? 1 - (frameNo - b.leftAt) / DISSOLVE : Math.min(1, (frameNo - b.born) / FORM);
          const s = shapes[b.shape];
          const sprite = s.sprites.get(px);
          if (p >= 1 && sprite) {
            const W = s.w * cell, H = s.h * cell;
            ctx.setTransform(dpr, 0, 0, dpr, Math.round(b.x * dpr), Math.round(b.y * dpr));
            ctx.rotate(b.tilt);
            ctx.scale(b.flip, 1);
            ctx.drawImage(sprite, -W / 2, -H / 2, W, H);
          } else {
            drawGrains(b, Math.max(0, p));
          }
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        buckets[d].forEach((k, tone) => {
          if (!k || !k.length) return;
          const v = TONES[tone];
          ctx.fillStyle = `rgb(${v},${v},${v - 4})`;
          ctx.beginPath();
          for (let i = 0; i < k.length; i += 3) ctx.rect(k[i], k[i + 1], k[i + 2], k[i + 2]);
          ctx.fill();
        });
      }
      ctx.globalAlpha = 1;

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
      if (m > 2 && m < 400) { // smooth the heading so the strings swing, not snap
        dirX += (mx / m - dirX) * 0.15; dirY += (my / m - dirY) * 0.15;
        const d = Math.hypot(dirX, dirY) || 1; dirX /= d; dirY /= d;
        motion = Math.max(motion, Math.min(1, (m - 4) / 20)); // a hand resting on the mouse (<4px) is not moving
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
