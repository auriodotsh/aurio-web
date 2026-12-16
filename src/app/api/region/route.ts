/** The visitor's country as Vercel sees it, so stock pairs can be closed to US persons. Nothing is stored. */
export async function GET(req: Request) {
  const country = req.headers.get("x-vercel-ip-country");
  return Response.json(
    { country: country && /^[A-Z]{2}$/.test(country) ? country : null },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
