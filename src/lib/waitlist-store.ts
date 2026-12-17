import { createHmac } from "node:crypto";

/**
 * The waitlist lives in Redis, reached over Upstash's REST API with plain fetch.
 *   waitlist:emails       a set of every email
 *   waitlist:joined       a hash, email -> the time it first joined (ISO, UTC)
 *   waitlist:rl:<hash>    tries from one IP address in the last 10 minutes; the key is a keyed hash of the address
 *                         and disappears after 10 minutes
 */
export const EMAILS_KEY = "waitlist:emails";
export const JOINED_KEY = "waitlist:joined";
export const RATE_MAX = 5;
export const RATE_WINDOW = 600; // seconds

type Store = { url: string; token: string };

/** Upstash's own names first, then the ones Vercel's storage integration sets. Null when neither pair is set. */
export function storeConfig(env: Record<string, string | undefined> = process.env): Store | null {
  const pairs = [
    [env.UPSTASH_REDIS_REST_URL, env.UPSTASH_REDIS_REST_TOKEN],
    [env.KV_REST_API_URL, env.KV_REST_API_TOKEN],
  ];
  for (const [url, token] of pairs)
    if (url?.startsWith("https://") && token) return { url: url.replace(/\/+$/, ""), token };
  return null;
}

export class StoreError extends Error {}

async function pipeline(store: Store, commands: (string | number)[][]): Promise<unknown[]> {
  let res: Response;
  try {
    res = await fetch(`${store.url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${store.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands.map((c) => c.map(String))),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new StoreError("no answer");
  }
  if (!res.ok) throw new StoreError(`status ${res.status}`);
  const out = (await res.json().catch(() => null)) as { result?: unknown; error?: string }[] | null;
  if (!Array.isArray(out) || out.length !== commands.length || out.some((r) => r?.error !== undefined))
    throw new StoreError("bad answer");
  return out.map((r) => r.result);
}

/** Counts a try from this address. Returns how many seconds to wait, or 0 when the try is allowed. */
export async function rateLimit(store: Store, ip: string): Promise<number> {
  const key = `waitlist:rl:${createHmac("sha256", store.token).update(ip).digest("hex").slice(0, 32)}`;
  const [, count, ttl] = await pipeline(store, [
    ["SET", key, 0, "EX", RATE_WINDOW, "NX"],
    ["INCR", key],
    ["TTL", key],
  ]);
  if (Number(count) <= RATE_MAX) return 0;
  return Number(ttl) > 0 ? Number(ttl) : RATE_WINDOW;
}

/** Adds the email. Joining again changes nothing, and the first join time stays. */
export async function addEmail(store: Store, email: string, now = new Date()): Promise<void> {
  await pipeline(store, [
    ["SADD", EMAILS_KEY, email],
    ["HSETNX", JOINED_KEY, email, now.toISOString()],
  ]);
}

/** The visitor's address as Vercel passes it on. */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-vercel-forwarded-for") ?? headers.get("x-forwarded-for") ?? "";
  return forwarded.split(",")[0].trim() || headers.get("x-real-ip")?.trim() || "unknown";
}
