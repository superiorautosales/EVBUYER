"use client";
import { useEffect, useRef, useState } from "react";
import { useMotion, useSeen } from "./motion";

export type Drive = "fsd_owned" | "eap" | "autopilot" | "fsd_sub";
type Thing = { x: number; z: number; w?: number; h?: number; l?: number; seen?: boolean };
type Shot = { ego: number; path: (z: number) => number; far: number; cars: Thing[]; walker?: number; stop?: number; light?: "red" | "green"; fade: number; speed: number; say: string };
const LANE = 3.7, LOOP = 9;
const ease = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Where everything is, t seconds into the loop. */
const scenes: Record<Drive, (t: number) => Shot> = {
  autopilot: (t) => ({ ego: 0, path: () => 0, far: 21 + Math.sin(t * 0.7) * 6 - 3, fade: 1, speed: 13, cars: [{ x: 0, z: 24 + Math.sin(t * 0.7) * 6, seen: true }, { x: LANE, z: 60 - ((t * 9) % 90), l: 4.8 }], say: "Stays in the lane and follows the car ahead" }),
  eap: (t) => {
    const k = ease((t - 2.3) / 2.4), slow = 34 - t * 7.4;
    return { ego: -LANE * k, path: (z) => -LANE * (t < 1.2 ? 0 : t < 2.3 ? ease(z / 26) * ease((t - 1.2) / 0.8) : mix(k, 1, ease(z / 18))), far: 46, fade: 1, speed: 17, cars: [{ x: 0, z: slow, seen: slow > 0 }, { x: LANE, z: 74 - t * 10 }], say: t < 2 ? "Sees a slower car ahead" : t < 4.7 ? "Changes lanes on the highway" : "Passes by itself" };
  },
  fsd_owned: (t) => {
    const stop = t < 3.4 ? mix(52, 8, 1 - (1 - t / 3.4) ** 2) : t < 5.9 ? 8 : 8 - (t - 5.9) ** 2 * 9, go = t > 5.6;
    return { ego: 0, path: () => 0, far: go ? 46 : Math.max(5, stop - 1), fade: 1, speed: t < 3.4 ? 26 * (1 - t / 3.4) : go ? (t - 5.9) * 18 : 0, stop, light: go ? "green" : "red", walker: t > 2.5 && t < 6 ? mix(-8, 9, (t - 2.5) / 3.4) : undefined, cars: [{ x: LANE, z: stop + 2.6, seen: true }], say: t < 3.2 ? "Sees the red light on a city street" : !go ? "Stops and waits for the person" : "Goes when it turns green" };
  },
  fsd_sub: (t) => ({ ego: 0, path: () => 0, far: 40, fade: t < 4.6 ? 1 : Math.max(0, 1 - (t - 4.6) / 0.9), speed: 13, cars: [{ x: 0, z: 46 }, { x: LANE, z: 70 - t * 8 }], say: t < 4.4 ? "Drives the same while you pay each month" : "You sell the car, and it turns off" }),
};

function draw(c: CanvasRenderingContext2D, W: number, H: number, kind: Drive, t: number) {
  const s = scenes[kind](t), hy = H * 0.33, f = W * 0.78, D = 8.6, up = 4.3, cam = s.ego * 0.72;
  const P = (x: number, h: number, z: number): [number, number] => { const k = f / Math.max(0.6, z + D); return [W / 2 + (x - cam) * k, hy + (up - h) * k]; };
  const shape = (pts: [number, number][], fill: string | CanvasGradient) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = fill; c.fill(); };
  const sky = c.createLinearGradient(0, 0, 0, hy); sky.addColorStop(0, "#06131a"); sky.addColorStop(0.7, "#17373c"); sky.addColorStop(1, "#c77b3a");
  c.fillStyle = sky; c.fillRect(0, 0, W, hy + 1);
  c.fillStyle = "#0b1a1c"; c.beginPath(); c.moveTo(0, hy + 1);
  for (let i = 0; i <= 24; i++) c.lineTo((i / 24) * W, hy - H * (0.03 + 0.045 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)))); c.lineTo(W, hy + 1); c.fill();
  const land = c.createLinearGradient(0, hy, 0, H); land.addColorStop(0, "#10231f"); land.addColorStop(1, "#050d0b"); c.fillStyle = land; c.fillRect(0, hy, W, H - hy);
  const near = -D + 1.6, L = -LANE * 1.5, R = LANE * 1.5;
  const road = c.createLinearGradient(0, hy, 0, H); road.addColorStop(0, "#27403f"); road.addColorStop(1, "#111b1c");
  shape([P(L - 1.4, 0, 1400), P(R + 1.4, 0, 1400), P(R + 1.4, 0, near), P(L - 1.4, 0, near)], road);
  const strip = (x: number, w: number, a: number, b: number, col: string) => shape([P(x - w, 0, b), P(x + w, 0, b), P(x + w, 0, a), P(x - w, 0, a)], col);
  strip(L, 0.08, near, 700, "#e8efe9"); strip(R, 0.08, near, 700, "#e8efe9");
  // City lights along the horizon, and headlights on the road
  for (let i = 0; i < 46; i++) { const x = ((i * 97.3) % 100) / 100, y = hy + 1 + ((i * 37) % 9) * H * 0.0022; if (Math.abs(x - 0.5) > 0.035) { c.fillStyle = i % 5 ? "#ffcf8acc" : "#ff8a5ecc"; c.fillRect(x * W, y, i % 3 ? 1.6 : 2.4, 1.6); } }
  const beam = c.createLinearGradient(0, P(0, 0, 4)[1], 0, P(0, 0, 30)[1]); beam.addColorStop(0, "#fff3d42e"); beam.addColorStop(1, "#fff3d400"); shape([P(s.ego - 1, 0, 4.6), P(s.ego + 1, 0, 4.6), P(s.ego + 4.6, 0, 30), P(s.ego - 4.6, 0, 30)], beam);
  const moved = s.stop !== undefined ? -s.stop : t * s.speed;
  for (const x of [-LANE / 2, LANE / 2]) for (let i = -2; i < 16; i++) { const a = i * 11 - (((moved % 11) + 11) % 11); if (a + 4.5 > near && a < 150) strip(x, 0.08, Math.max(near, a), a + 4.5, "#ffffffc8"); }
  if (kind === "autopilot") { c.save(); c.shadowColor = "#ffc52e"; c.shadowBlur = 16; for (const x of [-LANE / 2, LANE / 2]) strip(x, 0.05, 1, 44, "#ffc52ebb"); c.restore(); }
  if (s.stop !== undefined && s.stop > near) {
    for (let i = 0; i < 9; i++) { const x = L + 0.4 + i * 1.25; shape([P(x, 0, s.stop + 6), P(x + 0.65, 0, s.stop + 6), P(x + 0.65, 0, s.stop + 2.6), P(x, 0, s.stop + 2.6)], "#f4f7f4d0"); }
    shape([P(-LANE / 2, 0, s.stop + 1), P(LANE / 2, 0, s.stop + 1), P(LANE / 2, 0, s.stop + 0.4), P(-LANE / 2, 0, s.stop + 0.4)], "#fff");
    const z = s.stop + 13, [px, py] = P(R + 1.8, 0, z), [, ty] = P(R + 1.8, 6.4, z), [ax, ay] = P(0.4, 6.4, z), k = f / (z + D);
    c.strokeStyle = "#5c6b6e"; c.lineWidth = Math.max(2, k * 0.22); c.beginPath(); c.moveTo(px, py); c.lineTo(px, ty); c.lineTo(ax, ay); c.stroke();
    c.fillStyle = "#10181a"; c.beginPath(); c.roundRect(ax - k * 0.55, ay - k * 0.2, k * 1.1, k * 2.5, k * 0.2); c.fill();
    c.save(); const col = s.light === "red" ? "#ff4433" : "#38e08c"; c.shadowColor = col; c.shadowBlur = 26; c.fillStyle = col; c.beginPath(); c.arc(ax, ay + k * (s.light === "red" ? 0.35 : 1.75), k * 0.36, 0, 7); c.fill(); c.restore();
  }
  // The path the car plans to take
  if (s.fade > 0 && kind !== "autopilot") {
    const pts: [number, number][] = [], back: [number, number][] = [];
    for (let i = 0; i <= 26; i++) { const z = 3 + (s.far - 3) * (i / 26), x = s.path(z); pts.push(P(x - 0.85, 0.02, z)); back.unshift(P(x + 0.85, 0.02, z)); }
    const g = c.createLinearGradient(0, P(0, 0, 3)[1], 0, P(0, 0, Math.max(8, s.far))[1]); g.addColorStop(0, "#ffc52e"); g.addColorStop(1, "#ffc52e10");
    c.save(); c.globalAlpha = 0.86 * s.fade; c.shadowColor = "#ffc52e"; c.shadowBlur = 22; shape([...pts, ...back], g); c.restore();
  }
  const car = (o: Thing, me = false) => {
    if (o.z < -3.6 || o.z > 95) return;
    const w = (o.w ?? 1.95) / 2, h = o.h ?? 1.42, l = o.l ?? 4.6, z = o.z, b = 0.22, dim = Math.min(1, 1.35 - o.z / 90), side = o.x - cam > 0 ? -1 : 1;
    c.save(); c.globalAlpha = dim;
    shape([P(o.x - w * 1.25, 0, z - 0.7), P(o.x + w * 1.25, 0, z - 0.7), P(o.x + w * 1.2, 0, z + l + 0.5), P(o.x - w * 1.2, 0, z + l + 0.5)], "#00000070");
    const body = me ? ["#f7faf8", "#c3ccc8", "#dfe6e2"] : ["#83979a", "#54686b", "#6b8083"];
    if (Math.abs(o.x - cam) > 0.5) shape([P(o.x + side * w, b, z), P(o.x + side * w, 0.86, z), P(o.x + side * w, 0.86, z + l), P(o.x + side * w, b, z + l)], body[1]);
    shape([P(o.x - w, 0.88, z), P(o.x + w, 0.88, z), P(o.x + w * 0.96, 0.8, z + l), P(o.x - w * 0.96, 0.8, z + l)], body[2]);
    shape([P(o.x - w * 0.84, 0.92, z + 0.75), P(o.x + w * 0.84, 0.92, z + 0.75), P(o.x + w * 0.68, h, z + 1.7), P(o.x - w * 0.68, h, z + 1.7)], "#0d191b");
    shape([P(o.x - w * 0.7, 0.98, z + 0.9), P(o.x - w * 0.15, 0.98, z + 0.9), P(o.x - w * 0.32, h - 0.05, z + 1.62), P(o.x - w * 0.62, h - 0.05, z + 1.62)], "#ffffff14");
    shape([P(o.x - w * 0.68, h, z + 1.7), P(o.x + w * 0.68, h, z + 1.7), P(o.x + w * 0.64, h, z + 3.5), P(o.x - w * 0.64, h, z + 3.5)], me ? "#f1f5f3" : "#74898c");
    shape([P(o.x - w * 0.5, h + 0.01, z + 1.95), P(o.x + w * 0.5, h + 0.01, z + 1.95), P(o.x + w * 0.48, h + 0.01, z + 3.2), P(o.x - w * 0.48, h + 0.01, z + 3.2)], "#1b2a2b");
    const [x0, y0] = P(o.x - w, 0.9, z), [x1, y1] = P(o.x + w, b, z), g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, body[0]); g.addColorStop(1, body[1]);
    c.fillStyle = g; c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, (x1 - x0) * 0.1); c.fill();
    c.fillStyle = "#0c1415"; c.fillRect(x0 + (x1 - x0) * 0.08, y1 - (y1 - y0) * 0.2, (x1 - x0) * 0.84, (y1 - y0) * 0.26);
    c.shadowColor = "#ff3a28"; c.shadowBlur = (x1 - x0) * 0.16; c.fillStyle = "#ff4a36"; c.fillRect(x0 + (x1 - x0) * 0.05, y0 + (y1 - y0) * 0.24, (x1 - x0) * 0.9, Math.max(1.5, (y1 - y0) * 0.09));
    c.restore();
    if (o.seen) { const [bx, by] = P(o.x - w * 1.3, h + 0.35, z), [ex, ey] = P(o.x + w * 1.3, 0, z), q = (ex - bx) * 0.24; c.strokeStyle = "#ffc52e"; c.lineWidth = 2; c.beginPath(); for (const [X, Y, i, j] of [[bx, by, 1, 1], [ex, by, -1, 1], [bx, ey, 1, -1], [ex, ey, -1, -1]]) { c.moveTo(X + q * i, Y); c.lineTo(X, Y); c.lineTo(X, Y + q * j); } c.stroke(); }
  };
  const all = [...s.cars].sort((a, b) => b.z - a.z);
  for (const o of all) if (o.z >= 0) car(o);
  if (s.walker !== undefined && s.stop !== undefined) { const [x, y] = P(s.walker, 0, s.stop + 4.3), k = f / (s.stop + 4.3 + D), st = Math.sin(t * 9) * 0.24; c.strokeStyle = "#f7faf8"; c.lineCap = "round"; c.lineWidth = k * 0.2; c.beginPath(); c.moveTo(x - st * k, y); c.lineTo(x, y - 0.8 * k); c.lineTo(x + st * k, y); c.moveTo(x, y - 0.8 * k); c.lineTo(x, y - 1.35 * k); c.stroke(); c.fillStyle = "#f7faf8"; c.beginPath(); c.arc(x, y - 1.66 * k, 0.17 * k, 0, 7); c.fill(); c.strokeStyle = "#ffc52e"; c.lineWidth = 2; c.strokeRect(x - 0.55 * k, y - 2.05 * k, 1.1 * k, 2.15 * k); }
  car({ x: s.ego, z: 0 }, true);
  for (const o of all) if (o.z < 0) car(o);
  return s.say;
}

/** A moving picture of what each package does. Our own drawing, not Tesla's screen. */
export function DriveView({ kind }: { kind: Drive }) {
  const [wrap, seen] = useSeen<HTMLDivElement>(true, 0.15), canvas = useRef<HTMLCanvasElement>(null), motion = useMotion(), [say, setSay] = useState("");
  useEffect(() => {
    const el = canvas.current, box = wrap.current;
    if (!el || !box) return;
    const c = el.getContext("2d")!;
    let W = 0, H = 0, raf = 0, t = motion ? 0 : 2.9, last = 0;
    const paint = () => { if (W) setSay(draw(c, W, H, kind, t)); };
    const size = new ResizeObserver(() => { const r = box.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; el.width = W * k; el.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); paint(); });
    size.observe(box);
    const tick = (now: number) => { t = (t + Math.min(0.05, (now - (last || now)) / 1000)) % LOOP; last = now; paint(); raf = requestAnimationFrame(tick); };
    if (motion && seen) raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); size.disconnect(); };
  }, [kind, motion, seen, wrap]);
  return (
    <div ref={wrap} className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#06110e] sm:aspect-[16/10]">
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <p className="glass absolute inset-x-3 top-3 rounded-lg px-3.5 py-2 font-semibold leading-snug text-white sm:right-auto">{say}</p>
    </div>
  );
}
