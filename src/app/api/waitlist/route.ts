import { isEmail, normalizeEmail } from "@/lib/waitlist";
import { StoreError, addEmail, clientIp, databaseUrl, rateLimit } from "@/lib/waitlist-store";

const NO_STORE = { "Cache-Control": "no-store" };
const reply = (status: number, body: object, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { ...NO_STORE, ...headers } });

/**
 * Joins the waitlist. Body: {"email": "...", "website": ""}. `website` is a field people never see: bots that fill it
 * in get the normal answer and nothing is stored. New and repeated emails get the same answer, so nobody can find out
 * who is on the list. Emails are never logged.
 *   200 {ok: true}             joined, or already on the list
 *   400 {error: "invalid"}     not an email
 *   413 {error: "invalid"}     body too big
 *   429 {error: "rate"}        more than 5 tries from one address in 10 minutes
 *   503 {error: "closed"}      no database set up (DATABASE_URL)
 *   502 {error: "failed"}      the database didn't answer
 */
export async function POST(req: Request) {
  if (Number(req.headers.get("content-length") ?? 0) > 2048) return reply(413, { error: "invalid" });
  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > 2048) return reply(413, { error: "invalid" });
    body = JSON.parse(raw);
  } catch {
    return reply(400, { error: "invalid" });
  }
  if (!body || typeof body !== "object") return reply(400, { error: "invalid" });
  const { email: rawEmail, website } = body as { email?: unknown; website?: unknown };

  if (typeof website === "string" && website.trim() !== "") return reply(200, { ok: true });

  const email = normalizeEmail(rawEmail);
  if (!isEmail(email)) return reply(400, { error: "invalid" });

  const url = databaseUrl();
  if (!url) return reply(503, { error: "closed" });

  try {
    const wait = await rateLimit(url, clientIp(req.headers));
    if (wait > 0) return reply(429, { error: "rate" }, { "Retry-After": String(wait) });
    await addEmail(url, email);
  } catch (e) {
    if (!(e instanceof StoreError)) throw e;
    console.error(`waitlist: database error (${e.message})`);
    return reply(502, { error: "failed" });
  }
  return reply(200, { ok: true });
}
