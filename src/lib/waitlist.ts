/** What counts as an email. The waitlist form and /api/waitlist both use this, so they always agree. */

export const EMAIL_MAX = 254;

const LOCAL = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/;
const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const TLD = /^(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/;

/** trimmed and lowercased, or "" for anything that isn't a string */
export function normalizeEmail(v: unknown): string {
  return typeof v === "string" ? v.trim().toLowerCase() : "";
}

/** A plain address such as name@example.com. Expects the output of normalizeEmail. */
export function isEmail(s: string): boolean {
  if (s.length < 6 || s.length > EMAIL_MAX) return false;
  const at = s.indexOf("@");
  if (at < 1 || at !== s.lastIndexOf("@")) return false;
  const local = s.slice(0, at);
  const domain = s.slice(at + 1);
  if (local.length > 64 || !LOCAL.test(local)) return false;
  if (domain.length > 253) return false;
  const labels = domain.split(".");
  if (labels.length < 2 || !labels.every((l) => LABEL.test(l))) return false;
  return TLD.test(labels[labels.length - 1]);
}

/** Paths that stay as they are while aurio.sh shows the waitlist. Every other path goes to the waitlist page. */
export function keepPath(path: string): boolean {
  if (path === "/" || path === "/privacy") return true;
  if (/^\/(?:api|_next|_vercel|\.well-known)(?:\/|$)/.test(path) || path.startsWith("/__next")) return true;
  // files: the icons, the share picture, robots.txt, sitemap.xml and the pictures in /art
  return (path.split("/").pop() ?? "").includes(".");
}
