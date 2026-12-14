"use client";
import { useEffect, useRef } from "react";
import type { Coin } from "@/lib/store";
import { money } from "@/lib/bnb-price";

const PER = 5;
/** whole dollars on the axis, so small moves still read as different prices */
const tick = (bnb: number, usd: number | null) =>
  usd && bnb * usd < 1e5 ? `$${Math.round(bnb * usd).toLocaleString("en-US")}` : money(bnb, usd);
type C = { o: number; h: number; l: number; c: number; maker: number; dump: boolean };

export function CandleChart({
  coin,
  usd,
  labels,
}: {
  coin: Coin;
  usd: number | null;
  labels: { maker: string; floor: string };
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const price = useRef(usd);
  useEffect(() => {
    price.current = usd;
  }, [usd]);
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
      cv.width = w * d;
      cv.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const mouse = { x: -1, y: -1 };
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const out = () => (mouse.x = -1);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerleave", out);
    let raf = 0;
    let lo = 0;
    let hi = 0;
    let live = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const s = coin.sim;
      const src = s.withMaker;
      if (!src.length) return;
      const all: C[] = [];
      const off = src.length % PER;
      for (let i = Math.max(0, off - PER); i < src.length; i += PER) {
        const a = src.slice(Math.max(0, i), i + PER);
        if (!a.length) continue;
        const o = i > 0 ? src[i - 1] : a[0];
        all.push({
          o,
          c: a[a.length - 1],
          h: Math.max(o, ...a),
          l: Math.min(o, ...a),
          maker: 0,
          dump: false,
        });
      }
      for (const m of s.marks) {
        const k = all.length - 1 - Math.floor((src.length - m.i) / PER);
        if (!all[k]) continue;
        if (m.kind === "dump") all[k].dump = true;
        else if (m.kind !== "refill") all[k].maker += m.bnb;
      }
      const axis = w < 560 ? 58 : 76;
      const step = w < 560 ? 8 : 11;
      const show = all.slice(-Math.floor((w - axis - 10) / step));
      const n = show.length;
      const min = Math.min(...show.map((c) => c.l));
      const max = Math.max(...show.map((c) => c.h));
      const pad = Math.max((max - min) * 0.14, max * 0.02);
      const k = lo === hi ? 1 : 1 - Math.exp(-dt * 6);
      lo += (min - pad * 1.5 - lo) * k;
      hi += (max + pad - hi) * k;
      const cur = src[src.length - 1];
      live = live ? live + (cur - live) * (1 - Math.exp(-dt * 10)) : cur;
      const Y = (v: number) => h - 8 - ((v - lo) / (hi - lo)) * (h - 16);
      // a young coin starts on the left and grows to the right
      const right = n < Math.floor((w - axis - 10) / step) ? 14 + (n - 1) * step : w - axis - 12;
      const X = (i: number) => right - (n - 1 - i) * step;
      ctx.clearRect(0, 0, w, h);
      ctx.font = `600 12px ${font}`;
      ctx.textBaseline = "middle";
      for (let g = 0; g < 5; g++) {
        const v = lo + ((hi - lo) * (g + 0.5)) / 5;
        ctx.strokeStyle = "#f1e4db";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, Y(v));
        ctx.lineTo(w - axis, Y(v));
        ctx.stroke();
        ctx.fillStyle = "#8a6670";
        ctx.textAlign = "left";
        // leave room for the price label
        if (Math.abs(Y(v) - Y(live)) > 18)
          ctx.fillText(tick(v * coin.scale, price.current), w - axis + 8, Y(v));
      }
      // Floor orders that are in view: solid while waiting, faint once used up
      for (const o of s.orders) {
        const yy = Y(o.cap);
        if (yy < 12 || yy > h - 12) continue;
        ctx.globalAlpha = o.left > 0.001 ? 1 : 0.35;
        ctx.strokeStyle = "#d4897f";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.lineTo(w - axis, yy);
        ctx.stroke();
        ctx.setLineDash([]);
        const txt = `${labels.floor} ${o.left.toFixed(2)} BNB`;
        const tw = ctx.measureText(txt).width + 18;
        ctx.fillStyle = "#f9ddd6";
        ctx.beginPath();
        ctx.roundRect(w - axis - tw - 8, yy - 11, tw, 22, 8);
        ctx.fill();
        ctx.fillStyle = "#7b0224";
        ctx.textAlign = "center";
        ctx.fillText(txt, w - axis - tw / 2 - 8, yy + 0.5);
        ctx.globalAlpha = 1;
      }
      const bw = step * 0.62;
      show.forEach((c, i) => {
        const x = X(i);
        const close = i === n - 1 ? live : c.c;
        const up = close >= c.o;
        ctx.fillStyle = ctx.strokeStyle = up ? "#0d7350" : "#c01f38";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(x, Y(c.h));
        ctx.lineTo(x, Y(c.l));
        ctx.stroke();
        const t = Y(Math.max(c.o, close));
        ctx.beginPath();
        ctx.roundRect(x - bw / 2, t, bw, Math.max(1.6, Math.abs(Y(c.o) - Y(close))), 2);
        ctx.fill();
        if (c.maker > 0) {
          ctx.beginPath();
          ctx.arc(x, Y(c.l) + 11, Math.min(4, 2.2 + c.maker * 8), 0, 7);
          ctx.fillStyle = "#7b0224";
          ctx.fill();
        }
      });
      const y = Y(live);
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = "#7b0224";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w - axis, y);
      ctx.stroke();
      ctx.setLineDash([]);
      const tag = (yy: number, text: string, bg: string) => {
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(w - axis + 2, yy - 12, axis - 4, 24, 8);
        ctx.fill();
        ctx.fillStyle = "#fff4ec";
        ctx.textAlign = "center";
        ctx.fillText(text, w - axis / 2, yy + 0.5);
      };
      tag(y, tick(live * coin.scale, price.current), "#7b0224");
      if (mouse.x >= 0 && mouse.x < w - axis) {
        const i = Math.max(0, Math.min(n - 1, Math.round(n - 1 - (right - mouse.x) / step)));
        const x = X(i);
        ctx.strokeStyle = "#b98f92";
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.moveTo(0, mouse.y);
        ctx.lineTo(w - axis, mouse.y);
        ctx.stroke();
        tag(
          mouse.y,
          tick((lo + ((h - 8 - mouse.y) / (h - 16)) * (hi - lo)) * coin.scale, price.current),
          "#33020f",
        );
        const c = show[i];
        if (c.maker > 0) {
          const txt = `${labels.maker} ${c.maker.toFixed(3)} BNB`;
          const tw = ctx.measureText(txt).width + 22;
          const tx = Math.min(Math.max(x - tw / 2, 4), w - axis - tw - 4);
          ctx.fillStyle = "#33020f";
          ctx.beginPath();
          ctx.roundRect(tx, 6, tw, 26, 9);
          ctx.fill();
          ctx.fillStyle = "#fff4ec";
          ctx.textAlign = "center";
          ctx.fillText(txt, tx + tw / 2, 19.5);
        }
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerleave", out);
    };
  }, [coin, labels.maker, labels.floor]);
  return <canvas ref={ref} className="candles" aria-hidden="true" />;
}

/** small line for cards and rows */
export function Spark({ data, up, w = 96, h = 34 }: { data: number[]; up: boolean; w?: number; h?: number }) {
  const pts = data.slice(-120).filter((_, i) => i % 4 === 0);
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const d = pts
    .map(
      (v, i) =>
        `${i ? "L" : "M"}${((i / (pts.length - 1)) * w).toFixed(1)} ${(h - 3 - ((v - min) / (max - min || 1)) * (h - 6)).toFixed(1)}`,
    )
    .join("");
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className="spark"
      style={{ width: w, height: h, color: up ? "var(--up)" : "var(--down)" }}
      aria-hidden="true"
    >
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
