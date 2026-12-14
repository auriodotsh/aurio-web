"use client";
import { useSyncExternalStore } from "react";
let price: number | null = null;
let started = false;
const subs = new Set<() => void>();
async function load() {
  try {
    const r = await fetch("/api/bnb");
    const j = (await r.json()) as { usd: number | null };
    if (j.usd) {
      price = j.usd;
      subs.forEach((s) => s());
    }
  } catch {}
}
/** live BNB price, or null until it is known */
export function useBnb() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      if (!started) {
        started = true;
        void load();
        setInterval(load, 60_000);
      }
      return () => subs.delete(cb);
    },
    () => price,
    () => null,
  );
}
export function money(bnb: number, usd: number | null) {
  if (usd === null) return `${bnb < 10 ? bnb.toFixed(2) : Math.round(bnb)} BNB`;
  const v = bnb * usd;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(2)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(1)}K`;
  return `$${v.toFixed(v < 10 ? 2 : 0)}`;
}
