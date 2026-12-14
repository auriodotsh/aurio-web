"use client";
import { useSyncExternalStore } from "react";
import { DEFAULT_MIX, type Mix } from "@/components/FeeMixer";
import { GRADUATE_BNB, marketCap } from "./curve";
import { type Setup, setupWith } from "./launch";
import { type Mark, Sim } from "./sim";

/** Sample coins for the preview. They are labelled as samples and can be turned off in the header. */
export type Stage = "new" | "climbing" | "graduated";
export type Coin = {
  /** what the page address uses: two coins can share a ticker */
  id: string;
  ticker: string;
  name: string;
  look: number;
  image?: string;
  about: string;
  stage: Stage;
  mins: number;
  holders: number;
  mix: Mix;
  fee: number;
  sim: Sim;
  scale: number;
  copyOf?: string;
  mine?: boolean;
  by: string;
  links?: { x?: string; tg?: string; web?: string };
  /** everything chosen on the launch page */
  setup?: Setup;
};
const make = (
  c: Omit<Coin, "id" | "sim" | "scale" | "mix" | "fee" | "by"> & {
    start: number;
    maker: number;
    warm: number;
    seed: number;
    scale?: number;
    mix?: Mix;
    fee?: number;
    has?: Partial<Setup>;
  },
): Coin => {
  const { start, maker, warm, seed, has, ...rest } = c;
  const setup = setupWith({ ...has, fee: c.fee ?? 3, mix: c.mix ?? DEFAULT_MIX });
  const sim = new Sim(maker, start, seed, { floor: setup.floor.on ? setup.floor.levels : undefined });
  for (let i = 0; i < warm; i++) sim.tick();
  return {
    id: c.ticker,
    scale: 1,
    mix: DEFAULT_MIX,
    fee: 3,
    by: `sample ${(seed % 97) + 3}`,
    ...rest,
    setup,
    sim,
  };
};
let coins: Coin[] = [];
const seedCoins = () => [
  make({
    ticker: "SMPL1",
    name: "Sample 01",
    look: 0,
    about: "",
    stage: "new",
    mins: 3,
    holders: 41,
    start: 1.1,
    maker: 2,
    warm: 190,
    seed: 21,
    has: {
      floor: {
        on: true,
        open: true,
        levels: [
          { cap: 8.6, bnb: 0.3 },
          { cap: 7.4, bnb: 0.5 },
        ],
      },
      takeover: { on: true, days: 14 },
    },
  }),
  make({
    ticker: "SMPL2",
    name: "Sample 02",
    look: 1,
    about: "",
    stage: "new",
    mins: 6,
    holders: 58,
    start: 0.7,
    maker: 1,
    warm: 230,
    seed: 133,
    has: { first: 0.5 },
    mix: [60, 0, 10, 30, 0],
  }),
  make({
    ticker: "SMPL3",
    name: "Sample 03",
    look: 2,
    about: "",
    stage: "new",
    mins: 9,
    holders: 72,
    start: 1.6,
    maker: 3,
    warm: 260,
    seed: 517,
    has: { badge: { on: true, months: 3 } },
  }),
  make({
    ticker: "SMPL4",
    name: "Sample 04",
    look: 8,
    about: "",
    stage: "new",
    mins: 2,
    holders: 12,
    start: 0.4,
    maker: 0.25,
    warm: 130,
    seed: 77,
    fee: 5,
  }),
  make({
    ticker: "SMPL5",
    name: "Sample 05",
    look: 3,
    about: "",
    stage: "climbing",
    mins: 38,
    holders: 233,
    start: 5.2,
    maker: 4,
    warm: 420,
    seed: 909,
    has: {
      first: 2,
      badge: { on: true, months: 6 },
      floor: {
        on: true,
        open: true,
        levels: [
          { cap: 24, bnb: 0.8 },
          { cap: 19, bnb: 1.2 },
        ],
      },
      toll: { on: true, extra: 2 },
    },
    mix: [40, 20, 10, 20, 10],
  }),
  make({
    ticker: "SMPL6",
    name: "Sample 06",
    look: 4,
    about: "",
    stage: "climbing",
    mins: 71,
    holders: 418,
    start: 8.4,
    maker: 5,
    warm: 500,
    seed: 4021,
    has: { pair: "USD1" },
  }),
  make({
    ticker: "SMPL7",
    name: "Sample 07",
    look: 5,
    about: "",
    stage: "climbing",
    mins: 54,
    holders: 307,
    start: 6.3,
    maker: 2.5,
    warm: 460,
    seed: 671,
    has: { takeover: { on: true, days: 30 } },
    fee: 2,
  }),
  make({
    ticker: "SMPL8",
    name: "Sample 08",
    look: 6,
    about: "",
    stage: "climbing",
    mins: 96,
    holders: 190,
    start: 4.4,
    maker: 1.5,
    warm: 520,
    seed: 2203,
  }),
  make({
    ticker: "SMPL9",
    name: "Sample 09",
    look: 7,
    about: "",
    stage: "graduated",
    mins: 1500,
    holders: 1204,
    start: 9.5,
    maker: 8,
    warm: 560,
    seed: 88,
    has: { first: 2, badge: { on: true, months: 12 }, toll: { on: true, extra: 2 } },
    scale: 5.4,
  }),
  make({
    ticker: "SMPL10",
    name: "Sample 10",
    look: 9,
    about: "",
    stage: "graduated",
    mins: 3100,
    holders: 862,
    start: 7.5,
    maker: 6,
    warm: 560,
    seed: 3110,
    has: { pair: "stock", stock: "NVDA" },
    scale: 3.1,
  }),
  make({
    ticker: "SMPL11",
    name: "Sample 11",
    look: 10,
    about: "",
    stage: "graduated",
    mins: 5200,
    holders: 655,
    start: 6.1,
    maker: 3,
    warm: 560,
    seed: 1503,
    scale: 2.2,
  }),
];
export const capOf = (c: Coin) => marketCap(c.sim.y) * c.scale;
export const changeOf = (c: Coin) => {
  const a = c.sim.withMaker;
  const b = a[Math.max(0, a.length - 160)];
  return (a[a.length - 1] / b - 1) * 100;
};
export const progressOf = (c: Coin) => (c.stage === "graduated" ? 1 : Math.min(1, c.sim.y / GRADUATE_BNB));

/** your own coin moves on every tick, sample coins on every second one */
const TICK_MS = 420;
export const secondsAgo = (c: Coin, m: Mark) =>
  Math.max(1, Math.round(((c.sim.step - m.i) * TICK_MS * (c.mine ? 1 : 2)) / 1000));

let version = 0;
/** sample coins stay off until a visitor asks for them */
let examples = false;
const SAMPLES = "aurio-samples";
const subs = new Set<() => void>();
const emit = () => {
  version++;
  subs.forEach((s) => s());
};
let timer: ReturnType<typeof setInterval> | null = null;
const subscribe = (cb: () => void) => {
  if (!coins.length) {
    coins = seedCoins();
    try {
      examples = localStorage.getItem(SAMPLES) === "on";
    } catch {}
    queueMicrotask(emit);
  }
  subs.add(cb);
  timer ??= setInterval(() => {
    if (document.hidden) return;
    coins.forEach((c, i) => {
      if (c.mine || (version + i) % 2 === 0) c.sim.tick();
      if (c.mine) c.holders = 1 + Math.floor(c.sim.step / 6);
      if (c.sim.step % 190 === 60 + i * 7 && !c.mine) c.sim.sell(0.25 + (i % 4) * 0.2);
    });
    emit();
  }, TICK_MS);
  return () => {
    subs.delete(cb);
    if (!subs.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
};
/** re-renders about twice a second while sample coins are trading */
export function useCoins() {
  // the server and the first browser render both see version 0, so they always match
  const v = useSyncExternalStore(
    subscribe,
    () => version,
    () => 0,
  );
  return {
    coins: v ? coins.filter((c) => examples || c.mine) : [],
    examples: v > 0 && examples,
    ready: v > 0,
  };
}
export const setExamples = (v: boolean) => {
  examples = v;
  try {
    localStorage.setItem(SAMPLES, v ? "on" : "off");
  } catch {}
  emit();
};
export const addCoin = (
  c: Omit<Coin, "id" | "sim" | "scale" | "stage" | "mins" | "holders" | "by"> & {
    maker: number;
    dev: number;
  },
) => {
  const { maker, dev, ...rest } = c;
  const f = rest.setup?.floor;
  const sim = new Sim(maker, Math.max(0.02, dev), 1 + Math.floor(Math.random() * 9999), {
    share: rest.setup?.maker.share,
    floor: f?.on ? f.levels : undefined,
  });
  sim.tick();
  const id = `mine-${c.ticker}`;
  coins = [
    { ...rest, id, sim, scale: 1, stage: "new", mins: 0, holders: 1, mine: true, by: "you" },
    ...coins.filter((x) => x.id !== id),
  ];
  emit();
  return id;
};
export const findCoin = (id: string) => coins.find((c) => c.id === id);
export const hrefOf = (c: Coin) => `/app/coin/${encodeURIComponent(c.id)}`;
