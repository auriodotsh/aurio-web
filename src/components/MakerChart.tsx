"use client";
import { useEffect, useRef } from "react";
import type { Sim } from "@/lib/sim";

const N = 170;

/** what is on screen eases toward the real history, so changing the budget moves the line instead of redrawing it */
class Shown {
  v: number[] = [];
  base = 0;
  ease(real: number[], base: number, k: number) {
    if (base < this.base || !this.v.length) {
      this.v = [...real];
      this.base = base;
      return this.v;
    }
    if (base > this.base) {
      this.v.splice(0, base - this.base);
      this.base = base;
    }
    if (this.v.length > real.length) this.v.length = real.length;
    const last = this.v.length;
    for (let i = Math.max(0, last - N - 4); i < last; i++) this.v[i] += (real[i] - this.v[i]) * k;
    // new points start from where the line is, not from where it is heading
    const off = last ? this.v[last - 1] - real[last - 1] : 0;
    for (let i = last; i < real.length; i++) this.v.push(real[i] + off);
    return this.v;
  }
}
/** round numbers for the price lines */
const nice = (range: number) => {
  const p = 10 ** Math.floor(Math.log10(range / 3));
  return [1, 2, 5, 10].map((m) => m * p).find((s) => range / s <= 4.2) ?? p * 10;
};

/** Draws one coin twice: the solid line has Maker, the dotted line is the same trades without it. */
export function MakerChart({
  sim,
  running,
  onTick,
  labels,
  tps = 9,
}: {
  sim: React.RefObject<Sim>;
  running: boolean;
  onTick: () => void;
  labels: { with: string; without: string; sell: string };
  tps?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const tick = useRef(onTick);
  const text = useRef(labels);
  useEffect(() => {
    tick.current = onTick;
    text.current = labels;
  });

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const font = getComputedStyle(cv).fontFamily;
    let w = 0;
    let h = 0;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * d);
      cv.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let lo = NaN;
    let hi = NaN;
    const A = new Shown();
    const B = new Shown();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (sim.current.withMaker.length < 20) for (let i = 0; i < 104; i++) sim.current.tick();

    const draw = (dt: number) => {
      const s = sim.current;
      if (!w || !s.withMaker.length) return;
      const ease = calm ? 1 : 1 - Math.exp(-dt * 9);
      const a = A.ease(s.withMaker, s.base, ease);
      const b = B.ease(s.without, s.base, ease);
      const n = a.length;
      const frac = calm ? 0 : acc;
      const from = Math.max(0, n - N - 2);
      let min = Infinity;
      let max = -Infinity;
      for (let i = from; i < n; i++) {
        min = Math.min(min, a[i], b[i]);
        max = Math.max(max, a[i], b[i]);
      }
      const pad = Math.max(1.4, (max - min) * 0.2);
      const k = Number.isFinite(lo) ? 1 - Math.exp(-dt * 4) : 1;
      lo = k === 1 ? min - pad * 1.1 : lo + (min - pad * 1.1 - lo) * k;
      hi = k === 1 ? max + pad : hi + (max + pad - hi) * k;
      const right = w < 560 ? 92 : 122;
      const dx = (w - right) / N;
      const X = (i: number) => w - right - (n - 1 - i + frac) * dx;
      const Y = (v: number) => h - ((v - lo) / (hi - lo || 1)) * h;
      ctx.clearRect(0, 0, w, h);

      // price lines
      const st = nice(hi - lo);
      ctx.font = `500 12px ${font}`;
      ctx.textAlign = "left";
      ctx.lineWidth = 1;
      for (let v = Math.ceil(lo / st) * st; v < hi; v += st) {
        const y = Math.round(Y(v)) + 0.5;
        if (y < 44 || y > h - 14) continue;
        ctx.strokeStyle = "rgba(255,225,215,.08)";
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        ctx.fillStyle = "rgba(246,211,203,.5)";
        ctx.fillText(`${+v.toFixed(1)} BNB`, w < 560 ? 14 : 22, y - 7);
      }

      const trace = (arr: number[]) => {
        ctx.beginPath();
        let px = X(from);
        let py = Y(arr[from]);
        ctx.moveTo(px, py);
        for (let i = from + 1; i < n; i++) {
          const x = X(i);
          const y = Y(arr[i]);
          ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
          px = x;
          py = y;
        }
        ctx.lineTo(px, py);
      };
      // without
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.setLineDash([1.5, 6]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(243,190,186,.6)";
      trace(b);
      ctx.stroke();
      ctx.setLineDash([]);
      // with
      trace(a);
      ctx.lineTo(X(n - 1), h);
      ctx.lineTo(X(from), h);
      const g = ctx.createLinearGradient(0, Y(max), 0, h);
      g.addColorStop(0, "rgba(206,24,56,.5)");
      g.addColorStop(1, "rgba(206,24,56,0)");
      ctx.fillStyle = g;
      ctx.fill();
      trace(a);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = "#fff1e8";
      ctx.stroke();

      // what happened
      let clear = Infinity; // newest first, so labels never sit on top of each other
      for (let q = s.marks.length - 1; q >= 0; q--) {
        const m = s.marks[q];
        if (m.i < from + 1) break;
        const x = X(m.i);
        if (x < -20) break;
        const y = Y(a[Math.min(n - 1, Math.max(0, m.i - 1))]);
        if (m.kind === "dump") {
          const label = text.current.sell.replace("%", m.bnb.toFixed(1));
          ctx.font = `600 13px ${font}`;
          const tw = ctx.measureText(label).width + 22;
          const g2 = ctx.createLinearGradient(0, 40, 0, h);
          g2.addColorStop(0, "rgba(255,241,232,.45)");
          g2.addColorStop(1, "rgba(255,241,232,0)");
          ctx.strokeStyle = g2;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, 40);
          ctx.lineTo(x, h);
          ctx.stroke();
          if (x + tw / 2 < clear) {
            const left = Math.min(w - tw - 10, Math.max(10, x - tw / 2));
            ctx.fillStyle = "#fff1e8";
            ctx.beginPath();
            ctx.roundRect(left, 14, tw, 26, 6);
            ctx.fill();
            ctx.fillStyle = "#7b0224";
            ctx.textAlign = "center";
            ctx.fillText(label, left + tw / 2, 31.5);
            clear = left - 8;
          }
        } else {
          const sold = m.kind === "refill";
          ctx.beginPath();
          ctx.arc(x, y + (sold ? -15 : 15), m.kind === "catch" ? 4.5 : 3, 0, 7);
          if (sold) {
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = "#f3beba";
            ctx.stroke();
          } else {
            ctx.fillStyle = "#ff6b6f";
            ctx.fill();
          }
        }
      }
      // ends
      const ya = Y(a[n - 1]);
      const yb = Y(b[n - 1]);
      const near = Math.abs(ya - yb) < 20 ? (20 - Math.abs(ya - yb)) / 2 : 0;
      const up = ya <= yb ? 1 : -1;
      const end = (y: number, label: string, strong: boolean, dy: number) => {
        const x = X(n - 1);
        if (strong) {
          ctx.fillStyle = "rgba(255,241,232,.18)";
          ctx.beginPath();
          ctx.arc(x, y, 11, 0, 7);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(x, y, strong ? 5 : 3.5, 0, 7);
        ctx.fillStyle = strong ? "#fff1e8" : "#f3beba";
        ctx.fill();
        ctx.textAlign = "left";
        ctx.font = `${strong ? 700 : 500} ${w < 560 ? 12 : 14}px ${font}`;
        ctx.fillText(label, x + 17, y + dy);
      };
      end(yb, text.current.without, false, 4.5 + near * up);
      end(ya, text.current.with, true, 4.5 - near * up);
    };
    const ro = new ResizeObserver(() => {
      size();
      draw(0);
    });
    ro.observe(cv);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      acc += dt * tps;
      let moved = false;
      while (acc >= 1) {
        acc -= 1;
        sim.current.tick();
        moved = true;
      }
      if (moved) tick.current();
      draw(dt);
    };
    draw(1);
    if (running) raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [running, sim, tps]);
  return <canvas ref={ref} className="mchart" aria-hidden="true" />;
}
