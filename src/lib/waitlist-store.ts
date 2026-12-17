import { createHmac } from "node:crypto";
import { neon } from "@neondatabase/serverless";

/**
 * The waitlist lives in Postgres (Neon), reached over HTTP with Neon's own driver.
 *   waitlist          email -> when it joined
 *   waitlist_tries    one row per try: a keyed hash of the IP address and the time. Rows older than 10 minutes are
 *                     deleted whenever someone tries, so only the last 10 minutes are ever counted.
 * The tables are created the first time an instance needs them.
 */
export const RATE_MAX = 5;
export const RATE_WINDOW = 600; // seconds, the same 10 minutes as in the SQL below

/** DATABASE_URL, or POSTGRES_URL. Null when neither is a Postgres address. */
export function databaseUrl(env: Record<string, string | undefined> = process.env): string | null {
  const url = env.DATABASE_URL || env.POSTGRES_URL;
  return url && /^postgres(?:ql)?:\/\//.test(url) ? url : null;
}

/** The database failed. The message is a Postgres error code at most: never a value, so never an email. */
export class StoreError extends Error {}

type Sql = ReturnType<typeof neon>;
let conn: { url: string; sql: Sql; ready: Promise<unknown> | null } | null = null;

async function db<T>(url: string, work: (sql: Sql) => Promise<T>): Promise<T> {
  try {
    if (conn?.url !== url) conn = { url, sql: neon(url), ready: null };
    const c = conn;
    c.ready ??= c.sql
      .transaction([
        c.sql.query(
          "CREATE TABLE IF NOT EXISTS waitlist (email text PRIMARY KEY, joined_at timestamptz NOT NULL DEFAULT now())",
        ),
        c.sql.query(
          "CREATE TABLE IF NOT EXISTS waitlist_tries (ip_hash text NOT NULL, tried_at timestamptz NOT NULL DEFAULT now())",
        ),
        c.sql.query("CREATE INDEX IF NOT EXISTS waitlist_tries_ip ON waitlist_tries (ip_hash, tried_at)"),
      ])
      .catch((e: unknown) => {
        c.ready = null; // the next request tries again
        throw e;
      });
    await c.ready;
    return await work(c.sql);
  } catch (e) {
    const code = (e as { code?: unknown } | null)?.code;
    throw new StoreError(typeof code === "string" && /^[0-9A-Z]{5}$/.test(code) ? code : "no answer");
  }
}

/** Counts a try from this address. Returns how many seconds to wait, or 0 when the try is allowed. */
export async function rateLimit(url: string, ip: string): Promise<number> {
  // keyed with the database address, a secret, so the stored hash can't be turned back into the IP address
  const hash = createHmac("sha256", url).update(ip).digest("hex").slice(0, 32);
  return db(url, async (sql) => {
    const [, rows] = await sql.transaction([
      sql.query("DELETE FROM waitlist_tries WHERE tried_at <= now() - interval '10 minutes'"),
      sql.query(
        `WITH recent AS (
           SELECT count(*)::int AS n, min(tried_at) AS first FROM waitlist_tries WHERE ip_hash = $1::text
         ), added AS (
           INSERT INTO waitlist_tries (ip_hash) SELECT $1::text FROM recent WHERE n < $2::int RETURNING 1
         )
         SELECT n, ceil(extract(epoch FROM first + interval '10 minutes' - now()))::int AS wait FROM recent`,
        [hash, RATE_MAX],
      ),
    ]);
    const { n, wait } = (rows as { n: number; wait: number | null }[])[0];
    return n < RATE_MAX ? 0 : Math.max(1, wait ?? RATE_WINDOW);
  });
}

/** Adds the email. Joining again changes nothing, and the first join time stays. */
export async function addEmail(url: string, email: string): Promise<void> {
  await db(url, (sql) =>
    sql.query("INSERT INTO waitlist (email) VALUES ($1) ON CONFLICT (email) DO NOTHING", [email]),
  );
}

/** The visitor's address as Vercel passes it on. */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-vercel-forwarded-for") ?? headers.get("x-forwarded-for") ?? "";
  return forwarded.split(",")[0].trim() || headers.get("x-real-ip")?.trim() || "unknown";
}
