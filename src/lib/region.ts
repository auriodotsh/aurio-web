"use client";
import { useSyncExternalStore } from "react";
import { STOCK_BLOCKED } from "./pairs";

/** undefined while loading, null when unknown */
let country: string | null | undefined;
let started = false;
const subs = new Set<() => void>();
async function load() {
  try {
    const r = await fetch("/api/region", { cache: "no-store" });
    const j = (await r.json()) as { country: string | null };
    country = j.country;
  } catch {
    country = null;
  }
  subs.forEach((s) => s());
}
function useCountry() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      if (!started) {
        started = true;
        void load();
      }
      return () => subs.delete(cb);
    },
    () => country,
    () => undefined,
  );
}
/** true when the visitor is in the US or a US territory: tokenized stocks are closed to them */
export function useStocksBlocked() {
  const c = useCountry();
  return !!c && STOCK_BLOCKED.includes(c);
}
