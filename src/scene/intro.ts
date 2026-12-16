import { PETAL_POINTS } from "@/brand/petals";
import { WORD, WORD_STROKE, WORD_W } from "@/brand/wordmark";
import type { DuneScene } from "./dunes";
import { layout, skylines, sunAt } from "./ridges";

/**
 * The opening. One red sun splits into the three petals of the logo,
 * the petals unfold into the real skyline of the dunes, and the sun rises behind them.
 * Every frame is a pure function of time.
 */

type P = [number, number];
const TOP = 72; // points along the upper side
const BOT = 40; // points along the lower side
const COLS = 160; // samples of the real skyline across the screen
const PAPER = "#fcf6ef";
const WINE = [123, 2, 36];
const SUN = [163, 2, 32];
const LAYERS = [
  [184, 92, 101],
  [116, 18, 40],
  [82, 1, 24],
]; // far, middle, near

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (t: number, a: number, d: number) => clamp((t - a) / d);
const outQuint = (t: number) => 1 - Math.pow(1 - t, 5);
const outCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outBack = (t: number) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rgb = (a: number[], b: number[], t: number) =>
  `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t))).join(",")})`;

/** resample a closed outline so index 0 is the leftmost point and index TOP-1 the rightmost */
function align(points: P[]): P[] {
  const n = points.length;
  let l = 0;
  let r = 0;
  points.forEach((p, i) => {
    if (p[0] < points[l][0]) l = i;
    if (p[0] > points[r][0]) r = i;
  });
  const arc = (from: number, to: number, count: number, open: boolean) => {
    const seq: P[] = [];
    for (let i = from; ; i = (i + 1) % n) {
      seq.push(points[i]);
      if (i === to) break;
    }
    const len = [0];
    for (let i = 1; i < seq.length; i++)
      len.push(len[i - 1] + Math.hypot(seq[i][0] - seq[i - 1][0], seq[i][1] - seq[i - 1][1]));
    const total = len[len.length - 1];
    const out: P[] = [];
    let j = 0;
    for (let k = 0; k < count; k++) {
      const s = (open ? (k + 1) / (count + 1) : k / (count - 1)) * total;
      while (j < len.length - 2 && len[j + 1] < s) j++;
      const u = (s - len[j]) / (len[j + 1] - len[j] || 1);
      out.push([mix(seq[j][0], seq[j + 1][0], u), mix(seq[j][1], seq[j + 1][1], u)]);
    }
    return out;
  };
  return [...arc(l, r, TOP, false), ...arc(r, l, BOT, true)];
}

const PETALS = PETAL_POINTS.map((p) => align(p as P[]));
const CIRCLE: P[] = align(
  Array.from(
    { length: 180 },
    (_, i) => [Math.cos((i / 180) * Math.PI * 2 + Math.PI), Math.sin((i / 180) * Math.PI * 2 + Math.PI)] as P,
  ),
);
// petal order in the file is top, right, left. The top petal opens into the far dune, the left into the middle one, the right into the near one.
const ORDER = [0, 1, 2];

export const INTRO_LENGTH = 4.6;
export const INTRO_REVEAL = 3.05;
/** the finished logo rests here until the landscape is ready */
export const INTRO_HOLD = 2.06;

export class Intro {
  private ctx: CanvasRenderingContext2D;
  private lines: number[][] = [];
  private sun: [number, number, number] = [0, 0, 0];
  private glyphs = WORD.map((g) => ({
    ...g,
    f: g.fill ? new Path2D(g.fill) : null,
    s: g.stroke ? new Path2D(g.stroke) : null,
  }));
  private w = 0;
  private h = 0;
  private dpr = 1;

  /**
   * `sky` is the landscape's canvas, or null when there is no WebGL and the still picture is shown. The landscape itself
   * loads after the opening has started, so `scene` gives it once it is there.
   */
  constructor(
    private canvas: HTMLCanvasElement,
    private sky: HTMLCanvasElement | null,
    private scene: () => DuneScene | null,
  ) {
    this.ctx = canvas.getContext("2d")!;
    this.resize();
  }

  resize() {
    this.w = innerWidth;
    this.h = innerHeight;
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = this.w * this.dpr;
    this.canvas.height = this.h * this.dpr;
    // the same size the landscape reads from its canvas
    const w = this.sky ? this.sky.clientWidth || this.w : this.w;
    const h = this.sky ? this.sky.clientHeight || this.h : this.h;
    this.lines = this.sky
      ? skylines(w, h, COLS)
      : [0.62, 0.74, 0.86].map((y) => new Array(COLS).fill(this.h * y));
    this.sun = this.sky ? sunAt(w, h) : [this.w * 0.72, this.h * 0.35, this.h * 0.031];
  }

  /** final outline: the real ridge, with its corners far outside the screen */
  private dune(i: number): P[] {
    const { w, h } = this;
    const pad = w * 0.42;
    const line = this.lines[i];
    const top = Array.from({ length: TOP }, (_, c) => {
      const x = mix(-pad, w + pad, c / (TOP - 1));
      const k = Math.min(COLS - 1, Math.max(0, (x / w) * (COLS - 1)));
      const k0 = Math.floor(k);
      return [x, mix(line[k0], line[Math.min(COLS - 1, k0 + 1)], k - k0)] as P;
    });
    const bot = Array.from(
      { length: BOT },
      (_, k) => [mix(w + pad, -pad, (k + 1) / (BOT + 1)), h * 1.5] as P,
    );
    return [...top, ...bot];
  }
  draw(t: number) {
    const { ctx, w, h, dpr } = this;
    const fade = 1 - inOut(span(t, 3.02, 0.7));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);
    const scene = this.scene();
    if (scene) {
      scene.sun = 1; // the opening's own sun lands exactly on it
      scene.clear = outCubic(span(t, 2.9, 1.5));
    }
    if (fade <= 0) return;
    ctx.globalAlpha = fade;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);

    const unit = (Math.min(w, h) * (w < 700 ? 0.2 : 0.165)) / 100;
    const cx = w / 2;
    const cy = h * 0.455;

    // the sun that opened the page never left: it waits inside the logo, then takes its place in the sky
    const s = span(t, 2.24, 1.0);
    if (s > 0) {
      const [tx, ty, tr] = this.sun;
      const go = inOut(s);
      const lift = Math.sin(go * Math.PI) * h * 0.05;
      ctx.beginPath();
      ctx.arc(mix(cx, tx, go), mix(cy, ty, go) - lift, tr * outCubic(span(t, 2.24, 0.5)), 0, 7);
      ctx.fillStyle = `rgb(${SUN.join(",")})`;
      ctx.fill();
    }

    const grow = t < 0.75 ? outBack(span(t, 0.12, 0.62)) : 1;
    const breath = 1 - 0.05 * Math.sin(span(t, 2.04, 0.34) * Math.PI);
    const turn = -250 * (1 - outQuint(span(t, 0.72, 1.45))) * (Math.PI / 180);

    ORDER.forEach((pi, layer) => {
      const a = inOut(span(t, 0.7 + layer * 0.05, 0.92));
      const raw = span(t, 2.2 + (2 - layer) * 0.06, 1.0);
      const fall = raw > 0;
      // each petal lands as a round hill, and its shoulders open until it is the real skyline
      const y0 = inOut(span(raw, 0.05, 0.85));
      const x0 = inOut(span(raw, 0, 0.84));
      const open = inOut(span(raw, 0.36, 0.64));
      const mean = this.lines[layer].reduce((p, q) => p + q, 0) / COLS;
      // they drift apart as they fall, so the three never read as one shape
      const drift = Math.sin(Math.min(1, raw * 1.12) * Math.PI) * w * [0.05, -0.2, 0.2][layer];
      const co = Math.cos(turn);
      const si = Math.sin(turn);
      const petal = PETALS[pi];
      const dune = fall ? this.dune(layer) : null;
      ctx.beginPath();
      const pts: P[] = [];
      for (let i = 0; i < petal.length; i++) {
        const r = 24 * grow;
        const lx = mix(CIRCLE[i][0] * r, petal[i][0], a) * unit * breath;
        const ly = mix(CIRCLE[i][1] * r, petal[i][1], a) * unit * breath;
        let x = cx + lx * co - ly * si;
        let y = cy + lx * si + ly * co;
        if (dune) {
          const hx = w / 2 + CIRCLE[i][0] * w * 0.95;
          const hy = mean + h * 0.52 + CIRCLE[i][1] * h * 0.55;
          x = mix(x, mix(hx, dune[i][0], open), x0) + drift;
          y = mix(y, mix(hy, dune[i][1], open), y0);
        }
        pts.push([x, y]);
      }
      const n = pts.length;
      const mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const m = mid(pts[n - 1], pts[0]);
      ctx.moveTo(m[0], m[1]);
      for (let i = 0; i < n; i++) {
        const e = mid(pts[i], pts[(i + 1) % n]);
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]);
      }
      ctx.closePath();
      ctx.fillStyle = fall
        ? rgb(WINE, LAYERS[layer], inOut(span(raw, 0.02, 0.5)))
        : rgb(SUN, WINE, inOut(span(t, 0.75, 0.9)));
      ctx.fill();
    });

    // mist takes the side where the words will stand
    const haze = inOut(span(t, 2.72, 0.5));
    if (haze > 0 && w / h >= 0.8) {
      const art = layout(w, h);
      const g = ctx.createLinearGradient(
        art.x + mix(1500, 780, haze) * art.s,
        0,
        art.x + mix(2300, 1190, haze) * art.s,
        0,
      );
      for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(252,246,239,${inOut(i / 10)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    // wordmark
    const out = inOut(span(t, 2.22, 0.42));
    if (t > 1.2 && out < 1) {
      const ws = (unit * 190) / WORD_W;
      const y0 = cy + 138 * unit;
      ctx.lineWidth = WORD_STROKE;
      ctx.fillStyle = ctx.strokeStyle = rgb(WINE, WINE, 0);
      this.glyphs.forEach((g, i) => {
        const e = outQuint(span(t, 1.28 + i * 0.07, 0.8));
        const gx = (g.x + g.w / 2 - WORD_W / 2) * (1 + 0.22 * (1 - e) + 0.5 * out);
        ctx.save();
        ctx.globalAlpha = fade * clamp(e * 1.4) * (1 - out);
        ctx.translate(cx + gx * ws, y0 + (1 - e) * 16);
        ctx.scale(ws, ws);
        ctx.translate(-(g.x + g.w / 2), 0);
        if (g.f) ctx.fill(g.f, "evenodd");
        if (g.s) ctx.stroke(g.s);
        ctx.restore();
      });
    }
  }
}
