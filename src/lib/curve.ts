/** The bonding curve: (x + H)(y + R) = K, 1B supply, 800M sold, 16 BNB to graduate. */
export const SUPPLY = 1e9;
export const GRADUATE_BNB = 16;
export const R = GRADUATE_BNB / 3;
export const H = (8e8 * (R + GRADUATE_BNB)) / GRADUATE_BNB - SUPPLY;
export const K = (SUPPLY + H) * R;
export const FLAP_FEE = 0.01;

export const marketCap = (y: number) => ((y + R) ** 2 / K) * SUPPLY;
export const tokensLeft = (y: number) => K / (y + R) - H;
/** reserve after someone sells `tokens` back to the curve */
export const afterSell = (y: number, tokens: number) => Math.max(0, K / (tokensLeft(y) + tokens + H) - R);
/** tokens received for `bnb` (fee already taken) */
export const tokensFor = (y: number, bnb: number) => tokensLeft(y) - tokensLeft(y + bnb);

/**
 * What the create screen promises: time and size only, never volume. It has to match the contract:
 * 5% goes to the weekly burn, the start is bought in 150 pieces, and dumps get half of what's left per hour.
 */
export function estimate({
  budget,
  launchShare,
  every,
}: {
  budget: number;
  launchShare: number;
  every: number;
}) {
  const launch = budget * 0.95 * launchShare;
  const dump = budget * 0.95 - launch;
  const size = Math.max(0.002, launch / 150);
  return { size, seconds: Math.ceil(launch / size) * every, hour: Math.min(dump, Math.max(0.1, dump / 2)) };
}
export const duration = (s: number, zh = false) => {
  if (s < 60) return zh ? `${Math.round(s)} 秒` : `${Math.round(s)} sec`;
  if (s < 5400) return zh ? `${Math.round(s / 60)} 分钟` : `${Math.round(s / 60)} min`;
  const h = s / 3600;
  return zh ? `${h.toFixed(h < 10 ? 1 : 0)} 小时` : `${h.toFixed(h < 10 ? 1 : 0)} hours`;
};
export const bnb = (v: number, d = 2) =>
  v !== 0 && Math.abs(v) < 0.01 ? v.toFixed(4).replace(/0+$/, "") : v.toFixed(d);
