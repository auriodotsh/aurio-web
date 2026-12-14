import { cacheLife } from "next/cache";

async function price(): Promise<number | null> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 600 });
  const sources: [string, (j: never) => number][] = [
    [
      "https://data-api.binance.vision/api/v3/ticker/price?symbol=BNBUSDT",
      (j: { price: string }) => Number(j.price),
    ],
    [
      "https://api.coingecko.com/api/v3/simple/price?ids=binancecoin&vs_currencies=usd",
      (j: { binancecoin: { usd: number } }) => j.binancecoin.usd,
    ],
  ];
  for (const [url, pick] of sources) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (!r.ok) continue;
      const v = pick((await r.json()) as never);
      if (v > 0) return v;
    } catch {}
  }
  return null;
}
export async function GET() {
  return Response.json({ usd: await price() });
}
