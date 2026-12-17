import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Just enough of the waitlist's two tables, behind a stand-in for Neon's driver. */
const fake = vi.hoisted(() => {
  type Query = { text: string; params: unknown[] };
  const state = {
    now: Date.parse("2026-12-17T12:00:00Z"),
    emails: new Map<string, string>(),
    tries: [] as { hash: string; at: number }[],
    queries: [] as Query[],
    connections: [] as string[],
    fail: null as Error | null,
  };
  const run = ({ text, params }: Query): unknown[] => {
    state.queries.push({ text, params });
    if (state.fail) throw state.fail;
    if (text.startsWith("CREATE")) return [];
    if (text.startsWith("DELETE FROM waitlist_tries")) {
      state.tries = state.tries.filter((t) => t.at > state.now - 600_000);
      return [];
    }
    if (text.startsWith("WITH recent")) {
      const [hash, max] = params as [string, number];
      const mine = state.tries.filter((t) => t.hash === hash);
      const n = mine.length;
      if (n < max) state.tries.push({ hash, at: state.now });
      const first = n ? Math.min(...mine.map((t) => t.at)) : null;
      return [{ n, wait: first === null ? null : Math.ceil((first + 600_000 - state.now) / 1000) }];
    }
    if (text.startsWith("INSERT INTO waitlist (email)")) {
      const email = params[0] as string;
      if (!state.emails.has(email)) state.emails.set(email, new Date(state.now).toISOString());
      return [];
    }
    throw new Error(`unexpected query: ${text}`);
  };
  const neon = (url: string) => {
    state.connections.push(url);
    const query = (text: string, params: unknown[] = []) => {
      const q = { text: text.trim(), params };
      return {
        ...q,
        then: (ok: (v: unknown) => unknown, bad: (e: unknown) => unknown) => {
          try {
            return Promise.resolve(run(q)).then(ok, bad);
          } catch (e) {
            return Promise.reject(e).then(ok, bad);
          }
        },
      };
    };
    const transaction = async (qs: Query[]) => qs.map(run);
    return { query, transaction };
  };
  return { state, neon };
});
vi.mock("@neondatabase/serverless", () => ({ neon: fake.neon }));

import { POST } from "@/app/api/waitlist/route";
import { isEmail, keepPath, normalizeEmail } from "@/lib/waitlist";
import { RATE_MAX, databaseUrl } from "@/lib/waitlist-store";

const post = (body: unknown, ip = "203.0.113.7") =>
  POST(
    new Request("http://localhost/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

describe("email rules", () => {
  it("trims and lowercases", () => {
    expect(normalizeEmail("  Name.Last@Example.COM \n")).toBe("name.last@example.com");
    expect(normalizeEmail(42)).toBe("");
    expect(normalizeEmail(null)).toBe("");
  });

  it("accepts plain addresses", () => {
    for (const e of [
      "a@b.co",
      "name.last+tag@example.com",
      "x_y-z@mail.example.co.uk",
      "me@xn--fiqs8s.xn--fiqz9s",
    ])
      expect(isEmail(e), e).toBe(true);
  });

  it("refuses everything else", () => {
    const bad = [
      "",
      "plain",
      "@example.com",
      "name@",
      "name@example",
      "name@@example.com",
      "na me@example.com",
      "name@exa mple.com",
      ".name@example.com",
      "name.@example.com",
      "na..me@example.com",
      "name@-example.com",
      "name@example-.com",
      "name@example..com",
      "name@example.c",
      "name@example.123",
      "<script>@example.com",
      "a@b.c",
      `${"a".repeat(65)}@example.com`,
      `a@${"b".repeat(250)}.com`,
    ];
    for (const e of bad) expect(isEmail(e), e).toBe(false);
  });
});

describe("waitlist mode paths", () => {
  it("keeps the page, the privacy page, the API, Next's files and static files", () => {
    for (const p of [
      "/",
      "/privacy",
      "/api/waitlist",
      "/_next/static/chunks/a.js",
      "/_vercel/insights",
      "/icon.svg",
      "/apple-icon.png",
      "/opengraph-image.jpg",
      "/robots.txt",
      "/sitemap.xml",
      "/.well-known/security.txt",
      "/art/dunes-s.webp",
    ])
      expect(keepPath(p), p).toBe(true);
  });

  it("sends every other page to the waitlist", () => {
    for (const p of [
      "/app",
      "/app/launch",
      "/app/coin/0xabc",
      "/docs",
      "/risk",
      "/privacy/more",
      "/anything",
    ])
      expect(keepPath(p), p).toBe(false);
  });
});

describe("POST /api/waitlist", () => {
  const URL_ = "postgresql://user:pw@db.example.test/neondb?sslmode=require";
  let log: ReturnType<typeof vi.spyOn>;
  const s = fake.state;

  beforeEach(() => {
    vi.stubEnv("DATABASE_URL", URL_);
    vi.stubEnv("POSTGRES_URL", "");
    s.emails.clear();
    s.tries = [];
    s.queries = [];
    s.fail = null;
    log = vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("stores a new email, trimmed and lowercased, with its join time", async () => {
    const r = await post({ email: "  New.Person@Example.com ", website: "" });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true });
    expect([...s.emails.keys()]).toEqual(["new.person@example.com"]);
    expect(r.headers.get("Cache-Control")).toBe("no-store");
    const insert = s.queries.find((q) => q.text.startsWith("INSERT INTO waitlist (email)"))!;
    expect(insert.text).toContain("ON CONFLICT (email) DO NOTHING");
  });

  it("creates the tables once per instance", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://other@db.example.test/neondb");
    await post({ email: "one@example.com" });
    await post({ email: "two@example.com" });
    expect(
      s.queries.filter((q) => q.text.startsWith("CREATE TABLE")).map((q) => q.text.split(" (")[0]),
    ).toEqual(["CREATE TABLE IF NOT EXISTS waitlist", "CREATE TABLE IF NOT EXISTS waitlist_tries"]);
  });

  it("answers the same for an email that is already on the list, and keeps the first join time", async () => {
    const first = await post({ email: "same@example.com" });
    const time = s.emails.get("same@example.com");
    s.now += 60_000;
    const again = await post({ email: "SAME@example.com" });
    expect(again.status).toBe(first.status);
    expect(await again.json()).toEqual(await first.json());
    expect(s.emails.size).toBe(1);
    expect(s.emails.get("same@example.com")).toBe(time);
  });

  it("refuses bad emails and bad bodies without touching the database", async () => {
    for (const body of [{ email: "not-an-email" }, { email: 5 }, {}, "not json", "null", "[]"]) {
      const r = await post(body);
      expect(r.status, JSON.stringify(body)).toBe(400);
      expect(await r.json()).toEqual({ error: "invalid" });
    }
    const big = await post({ email: "a@b.co", pad: "x".repeat(3000) });
    expect(big.status).toBe(413);
    expect(s.queries).toEqual([]);
  });

  it("drops bots that fill in the hidden field, with the normal answer", async () => {
    const r = await post({ email: "bot@example.com", website: "https://spam.example" });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true });
    expect(s.queries).toEqual([]);
    expect(s.emails.size).toBe(0);
  });

  it("allows 5 tries per address in 10 minutes", async () => {
    for (let i = 0; i < RATE_MAX; i++) expect((await post({ email: `p${i}@example.com` })).status).toBe(200);
    s.now += 120_000;
    const sixth = await post({ email: "p6@example.com" });
    expect(sixth.status).toBe(429);
    expect(await sixth.json()).toEqual({ error: "rate" });
    expect(sixth.headers.get("Retry-After")).toBe("480");
    expect(s.emails.has("p6@example.com")).toBe(false);
    expect((await post({ email: "other@example.com" }, "198.51.100.1")).status).toBe(200);
    s.now += 480_000;
    expect((await post({ email: "p6@example.com" })).status).toBe(200);
  });

  it("never sends the IP address itself to the database", async () => {
    await post({ email: "ip@example.com" }, "203.0.113.99");
    expect(JSON.stringify(s.queries)).not.toContain("203.0.113.99");
  });

  it("returns 503 and touches nothing when no database is set up", async () => {
    vi.stubEnv("DATABASE_URL", "");
    const r = await post({ email: "early@example.com" });
    expect(r.status).toBe(503);
    expect(await r.json()).toEqual({ error: "closed" });
    expect(s.queries).toEqual([]);
  });

  it("reads DATABASE_URL, then POSTGRES_URL", () => {
    expect(databaseUrl({ DATABASE_URL: "postgresql://a/b", POSTGRES_URL: "postgres://c/d" })).toBe(
      "postgresql://a/b",
    );
    expect(databaseUrl({ POSTGRES_URL: "postgres://c/d" })).toBe("postgres://c/d");
    expect(databaseUrl({ DATABASE_URL: "https://not-postgres" })).toBeNull();
    expect(databaseUrl({})).toBeNull();
  });

  it("says so when the database fails, and never logs the email", async () => {
    s.fail = Object.assign(new Error("duplicate key: Key (email)=(secret.person@example.com)"), {
      code: "23505",
    });
    const r = await post({ email: "secret.person@example.com" });
    expect(r.status).toBe(502);
    expect(await r.json()).toEqual({ error: "failed" });
    expect(log).toHaveBeenCalledWith("waitlist: database error (23505)");
    expect(JSON.stringify(log.mock.calls)).not.toContain("secret.person");
    expect(JSON.stringify(log.mock.calls)).not.toContain("db.example.test");
  });
});
