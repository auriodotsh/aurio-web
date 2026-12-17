import { NextResponse, type NextRequest } from "next/server";
import { keepPath } from "@/lib/waitlist";

/**
 * Waitlist mode: aurio.sh is one page. The app, the docs and every other page send visitors to it with a temporary
 * redirect (307), so search engines keep the old pages in mind. The pages are still in the code: shipping main puts
 * the full site back as it was.
 */
export function proxy(request: NextRequest) {
  if (keepPath(request.nextUrl.pathname)) return NextResponse.next();
  return NextResponse.redirect(new URL("/", request.url), 307);
}

export const config = {
  // static files never reach the proxy; keepPath decides the rest
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
