import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/waitlist/route";
import { isEmail, keepPath, normalizeEmail } from "@/lib/waitlist";
import { EMAILS_KEY, JOINED_KEY, RATE_MAX, storeConfig } from "@/lib/waitlist-store";

/** Just enough of Redis behind Upstash's /pipeline endpoint for the waitlist. */
function fakeUpstash() {
  const strings = new Map<string, number>();
  const sets = new Map<string, Set<string>>();
  const hashes = new Map<string, Map<string, string>>();
  const calls: string[][][] = [];
  const run = ([cmd, key, ...args]: string[]): unknown => {
    switch (cmd) {
      case "SET":
        if (args.includes("NX") && strings.has(key)) return null;
        strings.set(key, Number(args[0]));
        return "OK";
      case "INCR":
        strings.set(key, (strings.get(key) ?? 0) + 1);
        return strings.get(key);
      case "TTL":
        return strings.has(key) ? 600 : -2;
      case "SADD": {
        const s = sets.get(key) ?? new Set();
        sets.set(key, s);
        const had = s.has(args[0]);
        s.add(args[0]);
        return had ? 0 : 1;
      }
      case "HSETNX": {
        const h = hashes.get(key) ?? new Map();
        hashes.set(key, h);
        if (h.has(args[0])) return 0;
        h.set(args[0], args[1]);
        return 1;
      }
    }
    return { error: `unknown ${cmd}` };
  };
  const fetch = vi.fn(async (url: string | URL, init?: RequestInit) => {
    expect(String(url)).toBe("https://fake.upstash.io/pipeline");
    expect((init?.headers as Record<string, string>).Authorization).toBe("Bearer test-token");
    const commands = JSON.parse(String(init?.body)) as string[][];
    calls.push(commands);
    return Response.json(commands.map((c) => ({ result: run(c) })));
  });
  return { fetch, sets, hashes, calls };
}

const post = (body: unknown, ip = "203.0.113.7") =>
  POST(
    new Request("http://localhost/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

const ENV = ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN"];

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
  it("keeps the page, the API, Next's files and static files", () => {
    for (const p of [
      "/",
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

  it("sends every page to the waitlist", () => {
    for (const p of [
      "/app",
      "/app/launch",
      "/app/coin/0xabc",
      "/docs",
      "/risk",
      "/privacy",
      "/anything/else",
    ])
      expect(keepPath(p), p).toBe(false);
  });
});

describe("POST /api/waitlist", () => {
  let upstash: ReturnType<typeof fakeUpstash>;
  let log: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    for (const k of ENV) vi.stubEnv(k, "");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://fake.upstash.io/");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
    upstash = fakeUpstash();
    vi.stubGlobal("fetch", upstash.fetch);
    log = vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("stores a new email, trimmed and lowercased, with its join time", async () => {
    const r = await post({ email: "  New.Person@Example.com ", website: "" });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true });
    expect([...upstash.sets.get(EMAILS_KEY)!]).toEqual(["new.person@example.com"]);
    const joined = upstash.hashes.get(JOINED_KEY)!.get("new.person@example.com")!;
    expect(new Date(joined).toISOString()).toBe(joined);
    expect(r.headers.get("Cache-Control")).toBe("no-store");
  });

  it("answers the same for an email that is already on the list, and keeps the first join time", async () => {
    const first = await post({ email: "same@example.com" });
    const time = upstash.hashes.get(JOINED_KEY)!.get("same@example.com");
    const again = await post({ email: "SAME@example.com" });
    expect(again.status).toBe(first.status);
    expect(await again.json()).toEqual(await first.json());
    expect(upstash.sets.get(EMAILS_KEY)!.size).toBe(1);
    expect(upstash.hashes.get(JOINED_KEY)!.get("same@example.com")).toBe(time);
  });

  it("refuses bad emails and bad bodies without touching storage", async () => {
    for (const body of [{ email: "not-an-email" }, { email: 5 }, {}, "not json", "null", "[]"]) {
      const r = await post(body);
      expect(r.status, JSON.stringify(body)).toBe(400);
      expect(await r.json()).toEqual({ error: "invalid" });
    }
    const big = await post({ email: "a@b.co", pad: "x".repeat(3000) });
    expect(big.status).toBe(413);
    expect(upstash.fetch).not.toHaveBeenCalled();
  });

  it("drops bots that fill in the hidden field, with the normal answer", async () => {
    const r = await post({ email: "bot@example.com", website: "https://spam.example" });
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true });
    expect(upstash.fetch).not.toHaveBeenCalled();
  });

  it("allows 5 tries per address in 10 minutes", async () => {
    for (let i = 0; i < RATE_MAX; i++) expect((await post({ email: `p${i}@example.com` })).status).toBe(200);
    const sixth = await post({ email: "p6@example.com" });
    expect(sixth.status).toBe(429);
    expect(await sixth.json()).toEqual({ error: "rate" });
    expect(sixth.headers.get("Retry-After")).toBe("600");
    expect(upstash.sets.get(EMAILS_KEY)!.has("p6@example.com")).toBe(false);
    expect((await post({ email: "other@example.com" }, "198.51.100.1")).status).toBe(200);
  });

  it("never sends the IP address itself to storage", async () => {
    await post({ email: "ip@example.com" }, "203.0.113.99");
    expect(JSON.stringify(upstash.calls)).not.toContain("203.0.113.99");
  });

  it("returns 503 and stores nothing when storage isn't set up", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    const r = await post({ email: "early@example.com" });
    expect(r.status).toBe(503);
    expect(await r.json()).toEqual({ error: "closed" });
    expect(upstash.fetch).not.toHaveBeenCalled();
  });

  it("also takes Vercel's KV_REST_API_URL and KV_REST_API_TOKEN", () => {
    expect(storeConfig({ KV_REST_API_URL: "https://kv.example.io", KV_REST_API_TOKEN: "t" })).toEqual({
      url: "https://kv.example.io",
      token: "t",
    });
    expect(storeConfig({ KV_REST_API_URL: "https://kv.example.io" })).toBeNull();
    expect(storeConfig({})).toBeNull();
  });

  it("says so when storage fails, and never logs the email", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("nope", { status: 500 })),
    );
    const r = await post({ email: "secret.person@example.com" });
    expect(r.status).toBe(502);
    expect(await r.json()).toEqual({ error: "failed" });
    expect(JSON.stringify(log.mock.calls)).not.toContain("secret.person");
  });
});
